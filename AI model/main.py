from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import uvicorn

app = FastAPI()

#مهم جدا للربط بين المشروعين
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# تعريف شكل البيانات
class PredictionInput(BaseModel):
    attendance: float
    gpa: float

# تحميل الموديل (المخ) اللي عملناه في الخطوة اللي فاتت
try:
    model = joblib.load("student_model.pkl")
    print("✅ تم تحميل موديل الذكاء الاصطناعي بنجاح!")
except:
    print("❌ خطأ: ملف student_model.pkl غير موجود!")

@app.post("/predict")
def predict(data: PredictionInput):
    # استخدام الموديل للتوقع
    prediction = model.predict([[data.attendance, data.gpa]])
    
    # هنرجع النسبة المئوية
    return {
        "success_probability": round(prediction[0], 2),
        "message": "AI Analysis Complete"
    }

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)