from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_ollama import OllamaEmbeddings, ChatOllama
from langchain_community.vectorstores import Chroma

PDF_PATH = "./DB.pdf"

# ---------------
# pdf loader
# ---------------
loader = PyPDFLoader(PDF_PATH)
documents = loader.load()

# ---------------
# chunk the document
# ---------------
splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
chunks = splitter.split_documents(documents)
print(f"Created {len(chunks)} chunks")

# ---------------
# embbed the chunks
# ---------------
embeddings = OllamaEmbeddings(model="nomic-embed-text")

# ---------------
# add to vector database
# ---------------
db = Chroma.from_documents(
    documents=chunks,
    embedding=embeddings,
    persist_directory="./storage/vectore_db"
)
print("vectordb ready")

# ---------------
# retrive when needed by similarity
# ---------------
retriver = db.as_retriever(search_kwargs={"k": 3})

# ---------------
# llm
# ---------------
llm = ChatOllama(model="phi3")

# ---------------
#chat loop
# ---------------
while True:
    question = input("\nAsk: ")
    if question.lower() == "exit":
        break
    docs = retriver.invoke(question)
    context = "\n\n".join(doc.page_content for doc in docs)

    prompt = f"""
     You are a helpful assistant.
     Use only provided context.

     Context: {context}

     Question: {question}
    """

    response = llm.invoke(prompt)

    print("\nAnswer: ")
    print(response.content)