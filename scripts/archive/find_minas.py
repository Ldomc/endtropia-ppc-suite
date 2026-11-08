import json, sys
sys.stdout.reconfigure(encoding='utf-8')

transcript_path = r'C:\Users\LeoDo\.gemini\antigravity\brain\8f8baa38-62c7-4bc6-b89c-72c8f6679c55\.system_generated\logs\transcript.jsonl'

with open(transcript_path, 'r', encoding='utf-8') as f:
    for line in f:
        data = json.loads(line)
        content = data.get('content', '')
        if 'minas' in content.lower():
            print(f"STEP {data.get('step_index')}:")
            print(content[:1000])
            print("="*60)

