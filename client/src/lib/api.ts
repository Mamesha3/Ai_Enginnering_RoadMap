// create todo, delete todo, request ai review
import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

// get todos
export const getTodos = async () => {
  const response = await axios.get(`${API_BASE_URL}/todo/v1/get`);
  return response.data;
};

// create todo
export const createTodo = async (todo: { title: string; description: string }) => {
  const response = await axios.post(`${API_BASE_URL}/todo/v1/create`, todo);
  return response.data;
};

// delete todo
export const deleteTodo = async (id: string) => {
  const response = await axios.delete(`${API_BASE_URL}/todo/v1/${id}`);
  return response.data;
};

// request ai review
export const requestAiReview = async (question: string) => {
  const response = await axios.post(`${API_BASE_URL}/todo/v1/ask/ai`, { question });
  return response.data;
};