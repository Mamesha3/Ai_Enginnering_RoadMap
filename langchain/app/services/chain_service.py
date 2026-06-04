from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnableLambda, RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from langchain_ollama import ChatOllama
from app.services.vectore_service import get_db
from app.services.memory_service import format_history, get_history


def format_docs(docs):
    return "\n".join(doc.page_content for doc in docs)

def get_chain():
    history = format_history()
    db = get_db()

    retriver =  db.as_retriever(search_kwargs={"k": 3})
    prompt = ChatPromptTemplate.from_template("""
               use the context and previous chat_history to answer.

               Context: {context}

               chat_history: {history}

               current_question: {question}
             """)   
    llm = ChatOllama(model="phi3")

    chain = (
        {
            "context": retriver |  RunnableLambda(format_docs),
            "history": RunnableLambda(lambda x: history),
            "question": RunnablePassthrough()
        }
        |  prompt 
        | llm 
        | StrOutputParser()
    )   
    return chain      