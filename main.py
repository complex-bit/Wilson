
from ollama import chat
import json

'''
def read() -> str:
    with open("prompt.txt", "r") as prompt:
        lines = prompt.readlines()
        return "".join(line for line in lines) 
'''

def load():
    with open('prompt.json', 'r') as file:
        data = json.load(file)
    return data

def main():
    # prompt = read()
    # print(prompt)
    prompt = load()
    stream = chat (
        model='wilson:latest',
        messages=[{'role': 'user', 'content': f"{prompt}"}],
        stream=True,
    )
    
    for chunk in stream:
        # print(chunk)
        print(chunk['message']['content'], end='', flush=True)
    
main()