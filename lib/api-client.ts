// API client configuration for FastAPI backend
const API_BASE_URL = ""

interface ApiError {
  error: string
}

class ApiClient {
  private baseUrl: string
  private token: string | null = null

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
    // Get token from localStorage if available
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token")
    }
  }

  setToken(token: string) {
    this.token = token
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token)
    }
  }

  clearToken() {
    this.token = null
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token")
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    }

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`
    }

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      })

      if (!response.ok) {
        const error: ApiError = await response.json()
        throw new Error(error.error || "An error occurred")
      }

      return await response.json()
    } catch (error) {
      console.error("[v0] API request failed:", error)
      throw error
    }
  }

  // Auth endpoints
  async login(email: string, password: string) {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })

    if (!response.ok) {
      const error: ApiError = await response.json()
      throw new Error(error.error || "Login failed")
    }

    const data = await response.json()
    return data
  }

  async register(email: string, password: string, fullName: string) {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, name: fullName }),
    })

    if (!response.ok) {
      const error: ApiError = await response.json()
      throw new Error(error.error || "Registration failed")
    }

    return await response.json()
  }

  async getCurrentUser() {
    const response = await fetch("/api/auth/me")
    if (!response.ok) return null
    const { user } = await response.json()
    return user
  }

  // Document endpoints
  async uploadDocument(file: File, metadata?: Record<string, any>) {
    const formData = new FormData()
    formData.append("file", file)
    if (metadata) {
      formData.append("metadata", JSON.stringify(metadata))
    }

    const headers: HeadersInit = {}
    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`
    }

    const response = await fetch(`${this.baseUrl}/documents/upload`, {
      method: "POST",
      headers,
      body: formData,
    })

    if (!response.ok) {
      const error: ApiError = await response.json()
      throw new Error(error.error || "Upload failed")
    }

    return await response.json()
  }

  async getDocuments() {
    return this.request("/documents/", { method: "GET" })
  }

  async getDocument(documentId: string) {
    return this.request(`/documents/${documentId}`, { method: "GET" })
  }

  async deleteDocument(documentId: string) {
    return this.request(`/documents/${documentId}`, { method: "DELETE" })
  }

  // Exam generation endpoints
  async generateExam(data: {
    document_id: string
    num_questions: number
    difficulty: string
    question_types: string[]
  }) {
    return this.request("/exams/generate", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async getExams() {
    return this.request("/exams/", { method: "GET" })
  }

  async getExam(examId: string) {
    return this.request(`/exams/${examId}`, { method: "GET" })
  }

  async submitExam(examId: string, answers: Record<string, any>) {
    return this.request(`/exams/${examId}/submit`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    })
  }

  // Statistics endpoints
  async getStatistics() {
    return this.request("/stats/dashboard", { method: "GET" })
  }

  async getRecentActivity() {
    return this.request("/stats/recent-activity", { method: "GET" })
  }

  // Akinator endpoints
  async startAkinator() {
    return this.request("/akinator/start", { method: "POST" })
  }

  async answerAkinator(sessionId: string, answer: string) {
    return this.request(`/akinator/${sessionId}/answer`, {
      method: "POST",
      body: JSON.stringify({ answer }),
    })
  }

  async getAkinatorResult(sessionId: string) {
    return this.request(`/akinator/${sessionId}/result`, { method: "GET" })
  }
}

export const apiClient = new ApiClient(API_BASE_URL)
