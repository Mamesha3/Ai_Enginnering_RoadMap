import uuid
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document
import pytesseract
from pdf2image import convert_from_path

def pdf_loader_chunk(file_path: str, filename: str):
    docs = extract_digital_pdf(file_path)
    extracted_text = "".join(doc.page_content for doc in docs)

    if not extracted_text.strip():
        print("scanned pdf detected")
        extracted_text = extract_scanned_pdf(file_path)
        docs = [Document(page_content=extracted_text)]
    else:
        print("digital pdf detected")    

    d_id = str(uuid.uuid4())

    for doc in docs:
        doc.metadata["filename"] = filename
        doc.metadata["document_id"] = d_id

    splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
    return splitter.split_documents(docs)    

def extract_digital_pdf(file_path: str):
    loader = PyPDFLoader(file_path)
    return loader.load()

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

def extract_scanned_pdf(file_path: str):
    pages = convert_from_path(file_path, poppler_path=r"C:\VS CODE/poppler-26.02.0/Library/bin")
    text = ""
    for page in pages:
        text += pytesseract.image_to_string(page) + "\n" 
    return text       

def get_sources(docs):
    return list(
        {
            (
                doc.metadata.get("filename"),
                doc.metadata.get("total_page")
            )
            for doc in docs
        }
    )    