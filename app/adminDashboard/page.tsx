"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { FormEvent } from "react";

interface Student {
  id: string;
  full_name: string;
  email: string;
  gpa: number;
  attendance_percentage: number;
  role: string;
  created_at: string;
}

interface Grade {
  id: string;
  student_id: string;
  subject: string;
  grade: number;
}

export default function AdminDashboard() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showGradesModal, setShowGradesModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentGrades, setStudentGrades] = useState<Grade[]>([]);
  const router = useRouter();

  const [newStudent, setNewStudent] = useState<{ full_name: string; email: string; password: string; gpa: string; attendance_percentage: string }>({
    full_name: "", email: "", password: "", gpa: "", attendance_percentage: ""
  });

  const [newGrade, setNewGrade] = useState<{ subject: string; grade: string }>({ subject: "", grade: "" });

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push("/");
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      if (profile?.role !== "admin") return router.push("/homepage");
      fetchStudents();
    };
    init();
  }, [router]);

  const fetchStudents = async () => {
    const { data } = (await supabase.from("profiles").select("*").eq("role", "student").order("created_at", { ascending: false }) as unknown) as { data: Student[] | null };
    if (data) setStudents(data);
    setLoading(false);
  };

  const handleAddStudent = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: newStudent.email,
      password: newStudent.password,
    });

    if (authError || !authData.user) return alert(authError?.message || "خطأ في التسجيل");

    const { error: profileError } = await supabase.from("profiles").insert([{
      id: authData.user.id,
      full_name: newStudent.full_name,
      email: newStudent.email,
      role: "student",
      gpa: parseFloat(newStudent.gpa) || 0,
      attendance_percentage: parseFloat(newStudent.attendance_percentage) || 0
    }]);

    if (!profileError) {
      setShowModal(false);
      fetchStudents();
    }
  };

  // وظائف إدارة الدرجات (جدول grades)
  const openGrades = async (student: Student) => {
    setSelectedStudent(student);
    const { data } = (await supabase.from("grades").select("*").eq("student_id", student.id) as unknown) as { data: Grade[] | null };
    setStudentGrades(data || []);
    setShowGradesModal(true);
  };

  const addGrade = async () => {
    if (!selectedStudent) return alert("لم يتم اختيار الطالب");
    
    const { error } = await supabase.from("grades").insert([{
      student_id: selectedStudent.id,
      subject: newGrade.subject,
      grade: parseInt(newGrade.grade) || 0
    }]);
    if (!error) {
      openGrades(selectedStudent);
      setNewGrade({ subject: "", grade: "" });
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-white text-black">جاري التحميل...</div>;

  return (
   <main className="min-h-screen bg-gray-50 p-6 text-black" dir="rtl">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-[#1A202C]">لوحة التحكم</h1>
            <p className="text-gray-500">إدارة الطلاب والدرجات الأكاديمية</p>
          </div>
          <button onClick={() => setShowModal(true)} className="bg-[#E0F2FE]! text-black px-5 py-2.5 rounded-xl shadow-sm hover:bg-[#BAE6FD]! transition-all font-bold text-sm border border-[#BAE6FD]">
            + إضافة طالب جديد
          </button>
        </header>

        <div className="bg-white rounded-4xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-right capitalize">
            <thead className="bg-[#F8F9FA]">
              <tr>
                <th className="p-6 text-sm font-semibold text-gray-600">الطالب</th>
                <th className="p-6 text-sm font-semibold text-gray-600">GPA</th>
                <th className="p-6 text-sm font-semibold text-gray-600">الحضور</th>
                <th className="p-6 text-sm font-semibold text-gray-600 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-t border-gray-50 hover:bg-gray-50 transition">
                  <td className="p-6 font-medium">{s.full_name}</td>
                  <td className="p-6 font-bold text-blue-600">{s.gpa}</td>
                  <td className="p-6">{s.attendance_percentage}%</td>
                  <td className="p-6 text-center">
                    <button onClick={() => openGrades(s)} className="text-sm bg-blue-50 text-blue-600 px-4 py-2 rounded-xl hover:bg-blue-100 transition">
                      إدارة الدرجات
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* مودال إدارة الدرجات */}
      {showGradesModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-2xl w-full shadow-2xl">
            <h2 className="text-2xl font-bold mb-4">درجات الطالب: {selectedStudent?.full_name}</h2>
            
            <div className="flex gap-2 mb-6">
              <input type="text" placeholder="المادة" className="flex-1 border-gray-100 border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" 
                      value={newGrade.subject} onChange={(e) => setNewGrade({...newGrade, subject: e.target.value})} />
              <input type="number" placeholder="الدرجة" className="w-24 border-gray-100 border p-3 rounded-xl outline-none" 
                      value={newGrade.grade} onChange={(e) => setNewGrade({...newGrade, grade: e.target.value})} />
              <button onClick={addGrade}  className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-bold">إضافة</button>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2 mb-6">
              {studentGrades.map((g) => (
                <div key={g.id} className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <span className="font-semibold">{g.subject}</span>
                  <span className="bg-white px-4 py-1 rounded-lg border font-bold text-blue-700">{g.grade}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setShowGradesModal(false)} className="w-full bg-gray-100 text-gray-700 py-3 rounded-xl font-bold">إغلاق</button>
          </div>
        </div>
      )}

      {/* مودال إضافة طالب (نفس ستايلك المعتاد) */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold mb-6 text-[#1A202C]">بيانات الحساب الجديد</h2>
            <form onSubmit={handleAddStudent} className="space-y-4">
              <input type="text" placeholder="الاسم الكامل" required className="w-full border-gray-100 border p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500" 
                      onChange={(e) => setNewStudent({...newStudent, full_name: e.target.value})} />
              <input type="email" placeholder="البريد الإلكتروني" required className="w-full border-gray-100 border p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500" 
                  onChange={(e) => setNewStudent({...newStudent, email: e.target.value})} />
              <input type="password" placeholder="كلمة المرور" required className="w-full border-gray-100 border p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500" 
                      onChange={(e) => setNewStudent({...newStudent, password: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                <input type="number" step="0.01" placeholder="GPA" className="border-gray-100 border p-4 rounded-2xl outline-none" 
                        onChange={(e) => setNewStudent({...newStudent, gpa: e.target.value})} />
                <input type="number" placeholder="الحضور %" className="border-gray-100 border p-4 rounded-2xl outline-none" 
                        onChange={(e) => setNewStudent({...newStudent, attendance_percentage: e.target.value})} />
              </div>
<div className="flex gap-6 pt-6 w-full"> 
  {/* زرار التأكيد - كبرنا الـ gap لـ 6 عشان ميبقوش لازقين */}
  <button 
    type="submit" 
    className="flex-2 bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 hover:shadow-xl transition-all active:scale-95"
  >
    تأكيد الإضافة
  </button>

  {/* زرار الإلغاء - عطيناه flex-1 عشان يكون أصغر شوية من زرار التأكيد وده أحلى في الـ UI */}
  <button 
    type="button" 
    onClick={() => setShowModal(false)} 
    className="flex-1 bg-gray-100 text-gray-600 py-4 rounded-2xl font-bold hover:bg-gray-200 transition-colors"
  >
    إلغاء
  </button>
</div>            </form>
          </div>
        </div>
      )}
    </main>
  );
}