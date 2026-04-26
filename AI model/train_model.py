import pandas as pd
from sklearn.ensemble import RandomForestRegressor
import joblib
import numpy as np

# 1. تجهيز بيانات تدريب (وهمية حالياً لمحاكاة الواقع)
# الموديل بيتعلم إن: حضور عالي + درجات سابقة عالية = نسبة نجاح عالية
data = {
    'attendance': [95, 40, 85, 30, 70, 60, 90, 20, 50, 80],
    'current_gpa': [3.8, 1.5, 3.2, 1.0, 2.8, 2.0, 3.9, 0.5, 2.2, 3.0],
    'success_prob': [98, 30, 88, 15, 75, 55, 99, 5, 45, 82]  # النتيجة اللي الموديل بيحاول يتوقعها
}

df = pd.DataFrame(data)

# 2. تحديد المدخلات (Features) والمخرجات (Target)
X = df[['attendance', 'current_gpa']]
y = df['success_prob']

# 3. إنشاء الموديل (Random Forest) وتدريبه
# اخترنا Random Forest لأنه قوي جداً في التوقعات دي
model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X, y)

# 4. حفظ الموديل كملف .pkl
# ده "المخ" اللي هنستخدمه في الـ FastAPI
joblib.dump(model, 'student_model.pkl')

print(" تم تدريب الموديل بنجاح وحفظ ملف student_model.pkl")

# تجربة سريعة للموديل
test_student = np.array([[85, 3.0]]) # طالب بيحضر 85% وجايب 3 GPA
prediction = model.predict(test_student)
print(f"🔮 توقع عشوائي لطالب (حضور 85%، GPA 3.0): {prediction[0]:.2f}%")