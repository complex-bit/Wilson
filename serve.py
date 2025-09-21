'''Not using
import ollama

MODEL = 'tinyllama'

def respond_client(client) -> str:
    response = client.generate(MODEL, prompt='Why is the sky blue?')
    return response['response']

def respond_chat(messages, client) -> str:
    response = client.chat(MODEL, messages=messages)
    return response['message']['content']
    
def serve():
    client = ollama.Client() # (defaults to http://127.0.0.1:11434)
    
    client_response = respond_client(client)
    print(f"{client_response=}")
    
    messages = [
        {'role': 'user', 'content': 'Hello, how are you?'},
    ]
    
    chat_response = respond_chat(messages, client)
    print(chat_response)
    
serve()
'''
