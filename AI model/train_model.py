import pandas as pd
from sklearn.ensemble import RandomForestRegressor
import joblib
import numpy as np

# 1. قراءة الملف
df = pd.read_csv('Student_Performance.csv')

# --- خطوة اختيارية للتأكد من الأسماء ---
# print(df.columns) 

# 2.تنظيف البيانات 
df = df.dropna() # حذف أي صفوف بها بيانات مفقودة

# ملاحظة: استبدل الأسماء أدناه بالأسماء الفعلية في ملف الـ CSV
X = df[['Attendance', 'GPA']] # تأكد من حالة الأحرف (كبيرة أو صغيرة)
y = df['Success_Probability'] 

# 4. إنشاء الموديل وتدريبه
model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X, y)

# 5. حفظ الموديل
joblib.dump(model, 'student_model.pkl')
print("✅ تم تدريب الموديل وحفظه بنجاح!")

# 6. تجربة الموديل بنفس الطريقة
test_student = np.array([[85, 3.0]]) 
prediction = model.predict(test_student)
print(f" التوقع للطالب: {prediction[0]:.2f}%")