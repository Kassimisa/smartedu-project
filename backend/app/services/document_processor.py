import os
from pypdf import PdfReader
from docx import Document
import aiofiles

class DocumentProcessor:
    async def extract_text(self, file_path: str, file_ext: str) -> str:
        if file_ext == ".pdf":
            return await self._extract_from_pdf(file_path)
        elif file_ext == ".docx":
            return await self._extract_from_docx(file_path)
        elif file_ext == ".txt":
            return await self._extract_from_txt(file_path)
        else:
            raise ValueError(f"Unsupported file type: {file_ext}")
    
    async def _extract_from_pdf(self, file_path: str) -> str:
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text.strip()
    
    async def _extract_from_docx(self, file_path: str) -> str:
        doc = Document(file_path)
        text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
        return text.strip()
    
    async def _extract_from_txt(self, file_path: str) -> str:
        async with aiofiles.open(file_path, 'r', encoding='utf-8') as f:
            text = await f.read()
        return text.strip()
