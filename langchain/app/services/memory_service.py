chat_history = []

def add_messages(role: str, content: str):
    chat_history.append({"role": role, "content": content})

def get_history():
    return chat_history[-4:]  

def format_history():
    history = get_history()
    return "\n".join(f"{msg['role']}: {msg['content']}" for msg in history)      