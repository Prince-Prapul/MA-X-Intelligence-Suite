from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import healthcare, finance, retail

app = FastAPI(title="MA-X-Intelligence Suite API")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(healthcare.router)
app.include_router(finance.router)
app.include_router(retail.router)

@app.get("/")
def read_root():
    return {"message": "MA-X-Intelligence Suite API is running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
