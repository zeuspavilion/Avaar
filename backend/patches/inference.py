from os import listdir, path
import numpy as np
import scipy, cv2, os, sys, argparse, audio
import json, subprocess, random, string
from tqdm import tqdm
from glob import glob
import torch, face_detection
from models import Wav2Lip
import platform

parser = argparse.ArgumentParser(description='Inference code to lip-sync videos in the wild using Wav2Lip models')

parser.add_argument('--checkpoint_path', type=str, 
					help='Name of saved checkpoint to load weights from', required=True)

parser.add_argument('--face', type=str, 
					help='Filepath of video/image that contains faces to use', required=True)
parser.add_argument('--audio', type=str, 
					help='Filepath of video/audio file to use as raw audio source', required=True)
parser.add_argument('--outfile', type=str, help='Video path to save result. See default for an e.g.', 
								default='results/result_voice.mp4')

parser.add_argument('--static', type=bool, 
					help='If True, then use only first video frame for inference', default=False)
parser.add_argument('--fps', type=float, help='Can be specified only if input is a static image (default: 25)', 
					default=25., required=False)

parser.add_argument('--pads', nargs='+', type=int, default=[0, 10, 0, 0], 
					help='Padding (top, bottom, left, right). Please adjust to include chin at least')

parser.add_argument('--face_det_batch_size', type=int, 
					help='Batch size for face detection', default=16)
parser.add_argument('--wav2lip_batch_size', type=int, help='Batch size for Wav2Lip model(s)', default=128)

parser.add_argument('--resize_factor', default=1, type=int, 
			help='Reduce the resolution by this factor. Sometimes, best results are obtained at 480p or 720p')

parser.add_argument('--crop', nargs='+', type=int, default=[0, -1, 0, -1], 
					help='Crop video to a smaller region (top, bottom, left, right). Applied after resize_factor and rotate arg. ' 
					'Useful if multiple face present. -1 implies the value will be auto-inferred based on height, width')

parser.add_argument('--box', nargs='+', type=int, default=[-1, -1, -1, -1], 
					help='Specify a constant bounding box for the face. Use only as a last resort if the face is not detected.'
					'Also, might work only if the face is not moving around much. Syntax: (top, bottom, left, right).')

parser.add_argument('--rotate', default=False, action='store_true',
					help='Sometimes videos taken from a phone can be flipped 90deg. If true, will flip video right by 90deg.'
					'Use if you get a flipped result, despite feeding a normal looking video')

parser.add_argument('--nosmooth', default=False, action='store_true',
					help='Prevent smoothing face detections over a short temporal window')

parser.add_argument('--face_det_stride', type=int, default=5,
					help='Run face detection every N frames and reuse/smooth boxes in between')

parser.add_argument('--temp_dir', type=str, default='temp',
					help='Per-job temporary directory to avoid concurrent write collisions')

parser.add_argument('--codeformer_checkpoint', type=str, default='',
					help='Optional path to codeformer.pth for face restoration')
parser.add_argument('--codeformer_fidelity', type=float, default=0.7,
					help='CodeFormer fidelity weight (0=max quality, 1=max identity)')

args = parser.parse_args()
args.img_size = 96

if os.path.isfile(args.face) and args.face.split('.')[1] in ['jpg', 'png', 'jpeg']:
	args.static = True

def get_smoothened_boxes(boxes, T):
	for i in range(len(boxes)):
		if i + T > len(boxes):
			window = boxes[len(boxes) - T:]
		else:
			window = boxes[i : i + T]
		boxes[i] = np.mean(window, axis=0)
	return boxes

def face_detect(images):
	detector = face_detection.FaceAlignment(face_detection.LandmarksType._2D, 
											flip_input=False, device=device)

	batch_size = args.face_det_batch_size
	stride = max(1, args.face_det_stride)
	sampled_indices = list(range(0, len(images), stride))
	sampled_images = [images[i] for i in sampled_indices]
	
	while 1:
		predictions = []
		try:
			for i in tqdm(range(0, len(sampled_images), batch_size)):
				predictions.extend(detector.get_detections_for_batch(np.array(sampled_images[i:i + batch_size])))
		except RuntimeError:
			if batch_size == 1: 
				raise RuntimeError('Image too big to run face detection on GPU. Please use the --resize_factor argument')
			batch_size //= 2
			print('Recovering from OOM error; New batch size: {}'.format(batch_size))
			continue
		break

	results = [None] * len(images)
	pady1, pady2, padx1, padx2 = args.pads
	found_any = False
	for s_idx, rect in zip(sampled_indices, predictions):
		if rect is None:
			continue

		found_any = True
		image = images[s_idx]
		y1 = max(0, rect[1] - pady1)
		y2 = min(image.shape[0], rect[3] + pady2)
		x1 = max(0, rect[0] - padx1)
		x2 = min(image.shape[1], rect[2] + padx2)
		box = [x1, y1, x2, y2]
		for offset in range(stride):
			if s_idx + offset < len(images):
				results[s_idx + offset] = box

	if not found_any:
		os.makedirs(args.temp_dir, exist_ok=True)
		cv2.imwrite(os.path.join(args.temp_dir, 'faulty_frame.jpg'), images[0])
		raise ValueError('Face not detected! Ensure the video contains a face in all the frames.')

	# Smooth only valid boxes; keep None entries as (-1, -1, -1, -1) so those frames pass through untouched
	valid_indices = [i for i, b in enumerate(results) if b is not None]
	if not args.nosmooth and len(valid_indices) > 0:
		valid_boxes = get_smoothened_boxes(np.array([results[i] for i in valid_indices]), T=5)
		for idx, box in zip(valid_indices, valid_boxes):
			results[idx] = box.tolist()

	final_results = []
	dummy_face = np.zeros((args.img_size, args.img_size, 3), dtype=np.uint8)
	for image, box in zip(images, results):
		if box is None:
			final_results.append([dummy_face, (-1, -1, -1, -1)])
		else:
			x1, y1, x2, y2 = [int(v) for v in box]
			final_results.append([image[y1:y2, x1:x2], (y1, y2, x1, x2)])

	del detector
	return final_results

def datagen(frames, mels):
	img_batch, mel_batch, frame_batch, coords_batch = [], [], [], []

	if args.box[0] == -1:
		if not args.static:
			face_det_results = face_detect(frames) # BGR2RGB for CNN face detection
		else:
			face_det_results = face_detect([frames[0]])
	else:
		print('Using the specified bounding box instead of face detection...')
		y1, y2, x1, x2 = args.box
		face_det_results = [[f[y1: y2, x1:x2], (y1, y2, x1, x2)] for f in frames]

	for i, m in enumerate(mels):
		idx = 0 if args.static else i%len(frames)
		frame_to_save = frames[idx].copy()
		face, coords = face_det_results[idx].copy()

		face = cv2.resize(face, (args.img_size, args.img_size))
			
		img_batch.append(face)
		mel_batch.append(m)
		frame_batch.append(frame_to_save)
		coords_batch.append(coords)

		if len(img_batch) >= args.wav2lip_batch_size:
			img_batch, mel_batch = np.asarray(img_batch), np.asarray(mel_batch)

			img_masked = img_batch.copy()
			img_masked[:, args.img_size//2:] = 0

			img_batch = np.concatenate((img_masked, img_batch), axis=3) / 255.
			mel_batch = np.reshape(mel_batch, [len(mel_batch), mel_batch.shape[1], mel_batch.shape[2], 1])

			yield img_batch, mel_batch, frame_batch, coords_batch
			img_batch, mel_batch, frame_batch, coords_batch = [], [], [], []

	if len(img_batch) > 0:
		img_batch, mel_batch = np.asarray(img_batch), np.asarray(mel_batch)

		img_masked = img_batch.copy()
		img_masked[:, args.img_size//2:] = 0

		img_batch = np.concatenate((img_masked, img_batch), axis=3) / 255.
		mel_batch = np.reshape(mel_batch, [len(mel_batch), mel_batch.shape[1], mel_batch.shape[2], 1])

		yield img_batch, mel_batch, frame_batch, coords_batch

mel_step_size = 16
device = 'cuda' if torch.cuda.is_available() else 'cpu'
print('Using {} for inference.'.format(device))

def _load(checkpoint_path):
	if device == 'cuda':
		checkpoint = torch.load(checkpoint_path)
	else:
		checkpoint = torch.load(checkpoint_path,
								map_location=lambda storage, loc: storage)
	return checkpoint

def load_model(path):
	model = Wav2Lip()
	print("Load checkpoint from: {}".format(path))
	checkpoint = _load(path)
	s = checkpoint["state_dict"]
	new_s = {}
	for k, v in s.items():
		new_s[k.replace('module.', '')] = v
	model.load_state_dict(new_s)

	model = model.to(device)
	return model.eval()

def load_codeformer(path):
	if not path or not os.path.isfile(path):
		return None
	import spandrel
	import spandrel_extra_arches
	spandrel.MAIN_REGISTRY.add(*spandrel_extra_arches.EXTRA_REGISTRY)
	descriptor = spandrel.ModelLoader().load_from_file(path)
	print("Load CodeFormer from: {}".format(path))
	return descriptor.to(device).eval()


def enhance_face_codeformer(cf_model, bgr_face):
	"""Restore a BGR face crop using CodeFormer (512x512) and return BGR uint8."""
	rgb = cv2.cvtColor(bgr_face, cv2.COLOR_BGR2RGB)
	resized = cv2.resize(rgb, (512, 512), interpolation=cv2.INTER_CUBIC)
	tensor = torch.from_numpy(resized).permute(2, 0, 1).unsqueeze(0).float().to(device) / 255.0
	with torch.no_grad():
		out = cf_model(tensor)
	out_np = (out.squeeze(0).clamp(0.0, 1.0).permute(1, 2, 0).cpu().numpy() * 255.0).astype(np.uint8)
	return cv2.cvtColor(out_np, cv2.COLOR_RGB2BGR)


def blend_face(frame, face_bgr, y1, y2, x1, x2):
	"""Feather-blend restored face back into frame to avoid square box seams."""
	h, w = y2 - y1, x2 - x1
	resized = cv2.resize(face_bgr, (w, h), interpolation=cv2.INTER_LANCZOS4)
	mask = np.zeros((h, w), dtype=np.float32)
	cv2.ellipse(mask, (w // 2, h // 2), (max(1, int(w * 0.45)), max(1, int(h * 0.45))), 0, 0, 360, 1.0, -1)
	k = max(3, (min(h, w) // 8) | 1)
	mask = cv2.GaussianBlur(mask, (k, k), 0)[..., None]
	roi = frame[y1:y2, x1:x2].astype(np.float32)
	blended = resized.astype(np.float32) * mask + roi * (1.0 - mask)
	frame[y1:y2, x1:x2] = blended.astype(np.uint8)


def main():
	if not os.path.isfile(args.face):
		raise ValueError('--face argument must be a valid path to video/image file')

	elif args.face.split('.')[1] in ['jpg', 'png', 'jpeg']:
		full_frames = [cv2.imread(args.face)]
		fps = args.fps

	else:
		video_stream = cv2.VideoCapture(args.face)
		fps = video_stream.get(cv2.CAP_PROP_FPS)

		print('Reading video frames...')

		full_frames = []
		while 1:
			still_reading, frame = video_stream.read()
			if not still_reading:
				video_stream.release()
				break
			if args.resize_factor > 1:
				frame = cv2.resize(frame, (frame.shape[1]//args.resize_factor, frame.shape[0]//args.resize_factor))

			if args.rotate:
				frame = cv2.rotate(frame, cv2.cv2.ROTATE_90_CLOCKWISE)

			y1, y2, x1, x2 = args.crop
			if x2 == -1: x2 = frame.shape[1]
			if y2 == -1: y2 = frame.shape[0]

			frame = frame[y1:y2, x1:x2]

			full_frames.append(frame)

	print ("Number of frames available for inference: "+str(len(full_frames)))

	if not args.audio.endswith('.wav'):
		print('Extracting raw audio...')
		os.makedirs(args.temp_dir, exist_ok=True)
		temp_wav = os.path.join(args.temp_dir, 'temp.wav')
		subprocess.check_call(['ffmpeg', '-y', '-i', args.audio, '-strict', '-2', temp_wav])
		args.audio = temp_wav

	wav = audio.load_wav(args.audio, 16000)
	mel = audio.melspectrogram(wav)
	print(mel.shape)

	if np.isnan(mel.reshape(-1)).sum() > 0:
		raise ValueError('Mel contains nan! Using a TTS voice? Add a small epsilon noise to the wav file and try again')

	mel_chunks = []
	mel_idx_multiplier = 80./fps 
	i = 0
	while 1:
		start_idx = int(i * mel_idx_multiplier)
		if start_idx + mel_step_size > len(mel[0]):
			mel_chunks.append(mel[:, len(mel[0]) - mel_step_size:])
			break
		mel_chunks.append(mel[:, start_idx : start_idx + mel_step_size])
		i += 1

	print("Length of mel chunks: {}".format(len(mel_chunks)))

	full_frames = full_frames[:len(mel_chunks)]

	batch_size = args.wav2lip_batch_size
	gen = datagen(full_frames.copy(), mel_chunks)

	for i, (img_batch, mel_batch, frames, coords) in enumerate(tqdm(gen, 
											total=int(np.ceil(float(len(mel_chunks))/batch_size)))):
		if i == 0:
			model = load_model(args.checkpoint_path)
			cf_model = load_codeformer(args.codeformer_checkpoint)
			print ("Model loaded")

			frame_h, frame_w = full_frames[0].shape[:-1]
			os.makedirs(args.temp_dir, exist_ok=True)
			result_avi = os.path.join(args.temp_dir, 'result.avi')
			out = cv2.VideoWriter(result_avi, 
									cv2.VideoWriter_fourcc(*'DIVX'), fps, (frame_w, frame_h))

		img_batch = torch.FloatTensor(np.transpose(img_batch, (0, 3, 1, 2))).to(device)
		mel_batch = torch.FloatTensor(np.transpose(mel_batch, (0, 3, 1, 2))).to(device)

		with torch.no_grad():
			pred = model(mel_batch, img_batch)

		pred = pred.cpu().numpy().transpose(0, 2, 3, 1) * 255.
		
		for p, f, c in zip(pred, frames, coords):
			y1, y2, x1, x2 = c
			if y1 < 0:
				out.write(f)
				continue
			p_u8 = p.astype(np.uint8)
			if cf_model is not None:
				p_u8 = enhance_face_codeformer(cf_model, p_u8)
				blend_face(f, p_u8, y1, y2, x1, x2)
			else:
				p_u8 = cv2.resize(p_u8, (x2 - x1, y2 - y1))
				f[y1:y2, x1:x2] = p_u8
			out.write(f)

	out.release()

	result_avi = os.path.join(args.temp_dir, 'result.avi')
	subprocess.check_call([
		'ffmpeg', '-y', '-i', args.audio, '-i', result_avi,
		'-strict', '-2', '-q:v', '1', args.outfile
	])

if __name__ == '__main__':
	main()
