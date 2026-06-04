import sys
import os

def transcribe(audio_path):
    try:
        from faster_whisper import WhisperModel
        
        # Default strategy: CPU, optional GPU acceleration if available
        model_size = "tiny"
        device = "cpu"
        compute_type = "int8"
        
        # Check for GPU (CUDA) availability
        try:
            import torch
            if torch.cuda.is_available():
                device = "cuda"
                compute_type = "float16"
        except ImportError:
            pass
            
        print(f"DEBUG: Initializing faster-whisper '{model_size}' model on {device.upper()} (compute_type={compute_type})...", file=sys.stderr)
        
        model = WhisperModel(model_size, device=device, compute_type=compute_type)
        segments, info = model.transcribe(audio_path, beam_size=5)
        text = " ".join([segment.text for segment in segments]).strip()
        
        print(text)
    except Exception as e:
        print(f"Error executing faster-whisper: {str(e)}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python transcribe.py <audio_file_path>", file=sys.stderr)
        sys.exit(1)
    
    audio_file = sys.argv[1]
    if not os.path.exists(audio_file):
        print(f"Audio file not found: {audio_file}", file=sys.stderr)
        sys.exit(1)
        
    transcribe(audio_file)
