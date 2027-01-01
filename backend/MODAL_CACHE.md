# Modal model cache

Use Python 3.11 in the intended Modal workspace. Review the upstream model licenses before use. From the repository root run

    python -m pip install "modal[api-proxy-support]==1.7.1"
    python -m modal setup
    python backend/test_model_cache.py
    python -m modal run backend/warm_models.py
    python -m modal deploy backend/modal_app.py

The warm step verifies SHA-256 and size against backend/model_manifest.json on a CPU worker. Run it before deployment and again to repair corruption. The GPU worker checks sizes at startup, automatically fills missing files and mounts the public volume read-only. Warm before first traffic to avoid a long cold start. Never place user media, saved voices or personal V5 profiles in the public model manifest. A new workspace needs its own cache.

Verify the deployed API before setting NEXT_PUBLIC_BACKEND_URL on Vercel Production to the printed HTTPS endpoint without a trailing slash. Rebuild the frontend after changing the variable.
