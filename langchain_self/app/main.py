from operator import itemgetter
from langchain_core.runnables import RunnablePassthrough, RunnableLambda
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_ollama import ChatOllama

prompt = ChatPromptTemplate.from_template("""
 give back user {number} best names for a {color} dog using 
 users description of their dog's eye and behaviour.
 And no description just names.

 user_no: {number}

 dog_color: {color}

 dog_des:{dog}
""")
llm = ChatOllama(model="phi3")
def dog_expression(dog_amount):
    return "it is female. hairy, playable and small size."

chain = (
    {
        "dog": RunnableLambda(dog_expression),
        "number": itemgetter("number"),
        "color": itemgetter("color")
    }
    | prompt 
    | llm 
    | StrOutputParser()
)

for chunk in chain.stream({"number": "10", "color": "brown and white"}):
    print(chunk, end="", flush=True)