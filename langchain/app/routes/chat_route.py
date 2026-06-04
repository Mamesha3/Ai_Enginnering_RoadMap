from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from app.services.pdf_loader import pdf_loader_chunk
from app.services.vectore_service import add_documents
import os
from uuid import uuid4

router = APIRouter(prefix="/ai", tags=["AI LANGCHAI"])

@router.post("/upload-file")
async def upload_files(files: list[UploadFile] = File(...)):
    all_chunks = []
    for file in files:
        unique_name = f"{uuid4()}_{file.filename}"
        file_path = os.path.join("./storage/pdfs", unique_name)
        with open(file_path, "wb") as buffer:
            buffer.write(await file.read())

        chunks = pdf_loader_chunk(file_path, file.filename) 
        all_chunks.extend(chunks)  
    add_documents(all_chunks)   

    return {"msg": "file uploaded successfully"}  

from fastapi.responses import StreamingResponse
from app.services.chain_service import get_chain
from app.services.memory_service import add_messages
from app.services.vectore_service import get_db
from app.services.pdf_loader import get_sources

class UserQuestion(BaseModel):
    question: str
@router.post("/ask")
async def ask_question(data: UserQuestion):
    if not data.question:
        raise HTTPException(status_code=400, detail="question prompt needed")
    db = get_db()

    retriver =  db.as_retriever(search_kwargs={"k": 3})
    docs = retriver.invoke(data.question) 
    sources = get_sources(docs) 
    print(sources)  

    chain = get_chain()
  
    add_messages("user", data.question)
    def generate():
        full_answer = ""
        for chunk in chain.stream(data.question):
            full_answer += chunk
            yield chunk
           
        add_messages("assistant", full_answer)    

    return StreamingResponse(generate(), media_type="text/plain")        