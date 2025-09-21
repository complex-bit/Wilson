import torch
from unsloth import FastLanguageModel

# check torch and cuda are working together:
# print(torch.__version__)
# print(torch.cuda.is_available()) # True if CUDA is installed and detected

# Load model:
model, tokenizer = FastLanguageModel.from_pretrained(
    model_name="unsloth/tinyllama",
    max_seq_length=2048, # 2048 tokens
    dtype=None, 
    load_in_4bit=True # using less bits
)

model = FastLanguageModel. get_peft_model(
    model,
    r= 16,
    target_modules = ["q_proj", "k_proj", "v_proj", "o_proj",
    "gate_proj", "up_proj", "down_proj",],
    lora_alpha = 16,
    lora_dropout = 0,
    bias = "none",
    use_gradient_checkpointing = "unsloth",
    random_state = 3407,
    use_rslora = False,
    loftq_config = None,
)

