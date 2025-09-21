# can create models with this:
'''Not using
import ollama
from ollama import Client

client = Client()
response = client.create(
  model='my-assistant',
  from_='tinyllama',
  system='You are mario from Super Mario Bros.',
  stream=False,
)

print(response)
'''