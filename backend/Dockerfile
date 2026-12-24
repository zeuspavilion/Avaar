FROM nvidia/cuda:12.4.1-cudnn-runtime-ubuntu22.04

ENV DEBIAN_FRONTEND=noninteractive \
    PYTHONUNBUFFERED=1 \
    COQUI_TOS_AGREED=1 \
    PIP_NO_CACHE_DIR=1

# System packages: Python 3.11, FFmpeg, Git, OpenCV & audio runtime libs
RUN apt-get update && apt-get install -y --no-install-recommends \
    software-properties-common \
    curl \
    git \
    ffmpeg \
    libgl1 \
    libglib2.0-0 \
    libsndfile1 \
    && add-apt-repository ppa:deadsnakes/ppa \
    && apt-get update && apt-get install -y --no-install-recommends \
    python3.11 \
    python3.11-dev \
    python3.11-venv \
    python3-pip \
    && rm -rf /var/lib/apt/lists/*

RUN ln -sf /usr/bin/python3.11 /usr/bin/python3 && \
    python3 -m pip install --upgrade pip

WORKDIR /app

# Install PyTorch 2.6.0 (CUDA 12.4) first so TTS doesn't pull CPU-only wheels
RUN pip install "numpy<2.0" && \
    pip install "torch==2.6.0" "torchvision==0.21.0" "torchaudio==2.6.0" --extra-index-url https://download.pytorch.org/whl/cu124

COPY requirements.txt .
RUN pip install --ignore-installed blinker -r requirements.txt

# Clone Wav2Lip and download checkpoints
RUN git clone https://github.com/Rudrabha/Wav2Lip.git /app/Wav2Lip && \
    mkdir -p /app/Wav2Lip/checkpoints /app/Wav2Lip/face_detection/detection/sfd /app/Wav2Lip/temp /app/jobs && \
    curl -L --retry 5 -o /app/Wav2Lip/checkpoints/wav2lip_gan.pth \
      "https://huggingface.co/Nekochu/Wav2Lip/resolve/main/wav2lip_gan.pth" && \
    curl -L --retry 5 -o /app/Wav2Lip/face_detection/detection/sfd/s3fd.pth \
      "https://www.adrianbulat.com/downloads/python-fan/s3fd-619a316812.pth" && \
    curl -L --retry 5 -o /app/Wav2Lip/checkpoints/codeformer.pth \
      "https://huggingface.co/datasets/Gourieff/ReActor/resolve/main/models/facerestore_models/codeformer-v0.1.0.pth"

# Copy backend application code + patched Wav2Lip inference.py
COPY Wav2Lip/inference.py /app/Wav2Lip/inference.py
COPY main.py voice_clone.py lip_sync.py video_utils.py ./

EXPOSE 8000

CMD ["python3", "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
