from langchain_ollama import OllamaEmbeddings
from langchain_chroma import Chroma


embbedings = OllamaEmbeddings(model="nomic-embed-text")

def get_db():
    return Chroma(
        persist_directory="./storages/vectore_db_files",
        embedding_function=embbedings
    )    

def add_documents(chunks):
    db = get_db()
    db.add_documents(chunks)
    return True    