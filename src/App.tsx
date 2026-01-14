import React, { useEffect, useState, useRef } from "react";

const STR = {
  ar: {
    title: "ArcadiaPoints — الإصدار 1.2",
    loginTitle: "تسجيل الدخول",
    signupTitle: "إنشاء حساب جديد",
    create: "تسجيل الدخول",
    signup: "إنشاء حساب",
    placeholder: "أدخل اسم المستخدم أو البريد الإلكتروني",
    pwd: "كلمة المرور",
    confirmPwd: "تأكيد كلمة المرور",
    email: "البريد الإلكتروني",
    dashboard: "الرئيسية",
    tasks: "المهام",
    store: "المتجر",
    groups: "المجموعات",
    profile: "الملف الشخصي",
    settings: "الإعدادات",
    logout: "تسجيل خروج",
    addTask: "أضف مهمة",
    taskName: "اسم المهمة",
    taskPoints: "النقاط (حد 15)",
    taskPublic: "عام؟",
    copy: "نسخ",
    copyOK: "تم النسخ",
    notSigned: "غير مسجل"
  },
  en: {
    title: "ArcadiaPoints — Version 1.2",
    loginTitle: "Login",
    signupTitle: "Create New Account",
    create: "Login",
    signup: "Sign Up",
    placeholder: "Enter username or email",
    pwd: "Password",
    confirmPwd: "Confirm Password",
    email: "Email",
    dashboard: "Dashboard",
    tasks: "Tasks",
    store: "Store",
    groups: "Groups",
    profile: "Profile",
    settings: "Settings",
    logout: "Logout",
    addTask: "Add Task",
    taskName: "Task name",
    taskPoints: "Points (max 15)",
    taskPublic: "Public?",
    copy: "Copy",
    copyOK: "Copied",
    notSigned: "Not signed"
  }
};

const STORAGE = "arcadia_points_v1_2";

// إزالة البيانات القديمة وحفظ الإصدار الجديد
localStorage.removeItem("arcadia_points_beta_1_2");

function readDB() {
  try {
    const data = localStorage.getItem(STORAGE);
    if (!data) {
      // إنشاء بيانات أولية جديدة
      return initializeDatabase();
    }
    return JSON.parse(data);
  } catch {
    return initializeDatabase();
  }
}

function initializeDatabase() {
  return {
    users: {},
    groups: [],
    notifications: [],
    schoolSchedule: {
      days: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'],
      periods: 6,
      classes: []
    },
    achievements: [
      {
        id: 'beginner',
        name: 'المبتدئ',
        description: 'أكمل أول 5 مهام',
        icon: '🏅',
        points: 10
      },
      {
        id: 'star',
        name: 'النجم الصاعد',
        description: 'احصل على 100 نقطة',
        icon: '⭐',
        points: 25
      },
      {
        id: 'organizer',
        name: 'المنظم',
        description: 'حافظ على ستريك لمدة 7 أيام',
        icon: '🗓️',
        points: 30
      },
      {
        id: 'hard_worker',
        name: 'المجتهد',
        description: 'أكمل 20 مهمة',
        icon: '💪',
        points: 40
      },
      {
        id: 'excellent',
        name: 'الممتاز',
        description: 'حافظ على تصنيف مجتهد لمدة شهر',
        icon: '👑',
        points: 50
      }
    ],
    messages: [],
    streaks: {},
    appSettings: {
      version: '1.2',
      maintenance: false,
      announcements: [
        '🎉 مرحباً بكم في ArcadiaPoints الإصدار 1.2',
        '🚀 ميزات جديدة: نظام المجموعات، الستريك، التصنيف الذكي',
        '🎨 واجهة مستخدم محسنة مع أنيميشنات جديدة',
        '🔗 نظام ربط متطور بين الطلاب وأولياء الأمور',
        '📱 تسجيل دخول باستخدام Google متاح الآن'
      ]
    }
  };
}

function writeDB(db) {
  localStorage.setItem(STORAGE, JSON.stringify(db));
}

function genStudentCode() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function genParentCode() {
  return "P-" + Math.random().toString(36).slice(2, 5).toUpperCase();
}

// ============================================
// المكونات المساعدة
// ============================================

function TaskManager({ userKey, db, addTask, completeTask, showToast, setDb }) {
  const [name, setName] = useState("");
  const [points, setPoints] = useState(5);
  const [isPublic, setIsPublic] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [editingTask, setEditingTask] = useState(null);
  const [editName, setEditName] = useState("");
  const [editPoints, setEditPoints] = useState(5);

  const tasks = db.users[userKey]?.tasks || [];
  
  const filteredTasks = tasks.filter(task => {
    if (activeFilter === 'completed') return task.completed;
    if (activeFilter === 'pending') return !task.completed;
    return true;
  });

  const handleAddTask = () => {
    if (!name.trim()) {
      showToast("الرجاء إدخال اسم المهمة");
      return;
    }
    if (points < 1 || points > 15) {
      showToast("النقاط يجب أن تكون بين 1 و 15");
      return;
    }
    addTask(name.trim(), parseInt(points), isPublic);
    setName("");
    setPoints(5);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setEditName(task.name);
    setEditPoints(task.points);
  };

  const handleSaveEdit = () => {
    if (!editName.trim()) {
      showToast("الرجاء إدخال اسم المهمة");
      return;
    }
    if (editPoints < 1 || editPoints > 15) {
      showToast("النقاط يجب أن تكون بين 1 و 15");
      return;
    }

    const updatedDb = { ...db };
    const taskIndex = updatedDb.users[userKey].tasks.findIndex(t => t.id === editingTask.id);
    if (taskIndex !== -1) {
      updatedDb.users[userKey].tasks[taskIndex] = {
        ...updatedDb.users[userKey].tasks[taskIndex],
        name: editName.trim(),
        points: parseInt(editPoints)
      };
      setDb(updatedDb);
      writeDB(updatedDb);
      showToast("تم تعديل المهمة بنجاح");
      setEditingTask(null);
    }
  };

  const handleDeleteTask = (taskId) => {
    if (!confirm("هل أنت متأكد من حذف هذه المهمة؟")) return;
    
    const updatedDb = { ...db };
    updatedDb.users[userKey].tasks = updatedDb.users[userKey].tasks.filter(t => t.id !== taskId);
    setDb(updatedDb);
    writeDB(updatedDb);
    showToast("تم حذف المهمة");
  };

  return (
    <div className="card">
      <h2>📝 إدارة المهام</h2>
      
      <div className="task-manager">
        <div className="panel">
          <h4 style={{marginBottom: '20px'}}>إضافة مهمة جديدة</h4>
          <div className="task-form">
            <input
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="اسم المهمة"
              style={{minWidth: '250px'}}
            />
            <input
              className="form-control"
              type="number"
              min="1"
              max="15"
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              placeholder="النقاط (1-15)"
              style={{width: '120px'}}
            />
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 15px',
              background: 'var(--bg)',
              borderRadius: '10px',
              border: '1px solid var(--border)'
            }}>
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                style={{width: '18px', height: '18px'}}
              />
              عامة
            </label>
            <button 
              className="btn primary"
              onClick={handleAddTask}
              style={{minWidth: '100px'}}
            >
              إضافة
            </button>
          </div>
        </div>

        <div className="panel">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
            <div className="filter-buttons">
              <button 
                className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
                onClick={() => setActiveFilter('all')}
              >
                الكل ({tasks.length})
              </button>
              <button 
                className={`filter-btn ${activeFilter === 'pending' ? 'active' : ''}`}
                onClick={() => setActiveFilter('pending')}
              >
                المعلقة ({tasks.filter(t => !t.completed).length})
              </button>
              <button 
                className={`filter-btn ${activeFilter === 'completed' ? 'active' : ''}`}
                onClick={() => setActiveFilter('completed')}
              >
                المكتملة ({tasks.filter(t => t.completed).length})
              </button>
            </div>
          </div>

          {editingTask ? (
            <div className="panel" style={{marginBottom: '20px'}}>
              <h4 style={{marginBottom: '15px'}}>تعديل المهمة</h4>
              <div className="task-form">
                <input
                  className="form-control"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="اسم المهمة"
                />
                <input
                  className="form-control"
                  type="number"
                  min="1"
                  max="15"
                  value={editPoints}
                  onChange={(e) => setEditPoints(e.target.value)}
                  placeholder="النقاط"
                  style={{width: '120px'}}
                />
                <button 
                  className="btn success"
                  onClick={handleSaveEdit}
                  style={{minWidth: '100px'}}
                >
                  حفظ
                </button>
                <button 
                  className="btn danger"
                  onClick={() => setEditingTask(null)}
                  style={{minWidth: '100px'}}
                >
                  إلغاء
                </button>
              </div>
            </div>
          ) : null}

          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📝</div>
              <div className="empty-state-text">لا توجد مهام</div>
              <div className="empty-state-subtext">
                {activeFilter === 'all' ? 'ابدأ بإضافة مهمتك الأولى' : 
                 activeFilter === 'pending' ? 'لا توجد مهام معلقة حالياً' : 
                 'لا توجد مهام مكتملة'}
              </div>
            </div>
          ) : (
            filteredTasks.slice().reverse().map(task => (
              <div key={task.id} className="task-item">
                <div style={{flex: 1}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px'}}>
                    <div style={{fontWeight: '700', fontSize: '16px'}}>{task.name}</div>
                    {task.completed && (
                      <span className="badge success" style={{fontSize: '10px'}}>مكتملة</span>
                    )}
                  </div>
                  <div style={{color: 'var(--muted)', fontSize: '13px'}}>
                    {task.points} نقطة • {task.public ? 'عامة' : 'خاصة'} • 
                    {new Date(task.createdAt).toLocaleDateString('ar-EG')}
                  </div>
                </div>
                <div className="task-actions">
                  {!task.completed ? (
                    <>
                      <button 
                        className="btn success"
                        onClick={() => completeTask(task.id)}
                        style={{padding: '10px 15px', fontSize: '14px'}}
                      >
                        ✓ إكمال
                      </button>
                      <button 
                        className="btn info"
                        onClick={() => handleEditTask(task)}
                        style={{padding: '10px 15px', fontSize: '14px'}}
                      >
                        ✏️ تعديل
                      </button>
                      <button 
                        className="btn danger"
                        onClick={() => handleDeleteTask(task.id)}
                        style={{padding: '10px 15px', fontSize: '14px'}}
                      >
                        🗑️ حذف
                      </button>
                    </>
                  ) : (
                    <span style={{color: 'var(--success)', fontWeight: 'bold', fontSize: '14px'}}>
                      مكتملة ✓
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function GroupsManager({ db, setDb, userKey, showToast, activeGroup, setActiveGroup }) {
  const [groupName, setGroupName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [description, setDescription] = useState("");
  
  const userGroups = db.groups?.filter(group => 
    group.members?.includes(userKey) || group.createdBy === userKey
  ) || [];

  const createGroup = () => {
    if (!groupName.trim()) {
      showToast("الرجاء إدخال اسم المجموعة");
      return;
    }

    const newGroup = {
      id: `group_${Date.now()}`,
      name: groupName,
      description: description || `مجموعة ${groupName}`,
      code: `GRP${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      members: [userKey],
      createdBy: userKey,
      tasks: [],
      createdAt: Date.now(),
      settings: {
        public: true,
        allowInvites: true,
        maxMembers: 20
      }
    };

    const updatedDb = { ...db };
    updatedDb.groups = updatedDb.groups || [];
    updatedDb.groups.push(newGroup);
    setDb(updatedDb);
    writeDB(updatedDb);
    
    setGroupName("");
    setDescription("");
    showToast(`تم إنشاء مجموعة "${groupName}" بنجاح! 🎉`);
  };

  const joinGroup = () => {
    if (!joinCode.trim()) {
      showToast("الرجاء إدخال كود المجموعة");
      return;
    }

    const updatedDb = { ...db };
    const group = updatedDb.groups.find(g => g.code === joinCode);
    
    if (!group) {
      showToast("كود المجموعة غير صحيح");
      return;
    }

    if (group.members.includes(userKey)) {
      showToast("أنت بالفعل عضو في هذه المجموعة");
      return;
    }

    group.members.push(userKey);
    setDb(updatedDb);
    writeDB(updatedDb);
    
    setJoinCode("");
    showToast("تم الانضمام للمجموعة بنجاح! 👥");
  };

  const leaveGroup = (groupId) => {
    if (!confirm("هل أنت متأكد من مغادرة المجموعة؟")) return;
    
    const updatedDb = { ...db };
    const groupIndex = updatedDb.groups.findIndex(g => g.id === groupId);
    
    if (groupIndex !== -1) {
      const group = updatedDb.groups[groupIndex];
      group.members = group.members.filter(member => member !== userKey);
      
      // إذا لم يعد هناك أعضاء، احذف المجموعة
      if (group.members.length === 0) {
        updatedDb.groups.splice(groupIndex, 1);
      }
      
      setDb(updatedDb);
      writeDB(updatedDb);
      showToast("تم مغادرة المجموعة");
    }
  };

  if (activeGroup) {
    const group = db.groups.find(g => g.id === activeGroup);
    return (
      <div>
        <button 
          className="btn"
          onClick={() => setActiveGroup(null)}
          style={{marginBottom: '20px'}}
        >
          ← العودة للمجموعات
        </button>
        
        <div className="card">
          <h2>{group?.name}</h2>
          <div className="panel">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px'}}>
              <div>
                <div style={{color: 'var(--muted)', fontSize: '14px', marginBottom: '10px'}}>
                  {group?.description}
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
                  <div style={{color: 'var(--muted)'}}>
                    <strong>{group?.members?.length || 0}</strong> عضو
                  </div>
                  <div 
                    className="group-code"
                    onClick={() => {
                      navigator.clipboard.writeText(group.code);
                      showToast("تم نسخ كود المجموعة");
                    }}
                    style={{cursor: 'pointer'}}
                  >
                    {group?.code}
                  </div>
                </div>
              </div>
              <button 
                className="btn danger"
                onClick={() => leaveGroup(group.id)}
              >
                مغادرة المجموعة
              </button>
            </div>
            
            <div style={{marginTop: '25px'}}>
              <h4 style={{marginBottom: '15px'}}>أعضاء المجموعة</h4>
              {group?.members?.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">👥</div>
                  <div className="empty-state-text">لا يوجد أعضاء</div>
                </div>
              ) : (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                  gap: '15px'
                }}>
                  {group.members.map(member => (
                    <div key={member} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '15px',
                      background: 'var(--bg)',
                      borderRadius: '12px',
                      border: '1px solid var(--border)',
                      transition: 'all 0.3s ease'
                    }}>
                      <img 
                        src={db.users[member]?.profile?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member)}&size=64`}
                        alt={member}
                        style={{
                          width: '45px',
                          height: '45px',
                          borderRadius: '50%',
                          objectFit: 'cover'
                        }}
                      />
                      <div style={{flex: 1}}>
                        <div style={{fontWeight: '600', fontSize: '14px'}}>
                          {db.users[member]?.profile?.nickname || member}
                        </div>
                        <div style={{color: 'var(--muted)', fontSize: '12px'}}>
                          {db.users[member]?.points || 0} نقطة
                        </div>
                      </div>
                      {member === group.createdBy && (
                        <span className="badge primary" style={{fontSize: '10px'}}>منشئ</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>👥 إدارة المجموعات</h2>
      
      <div className="panel">
        <h4 style={{marginBottom: '20px'}}>إنشاء مجموعة جديدة</h4>
        <div style={{marginBottom: '15px'}}>
          <input
            className="form-control"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="اسم المجموعة"
            style={{marginBottom: '15px'}}
          />
          <textarea
            className="form-control"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="وصف المجموعة (اختياري)"
            rows="3"
            style={{marginBottom: '15px'}}
          />
          <button 
            className="btn primary"
            onClick={createGroup}
            style={{width: '100%'}}
          >
            إنشاء المجموعة
          </button>
        </div>
      </div>

      <div className="panel">
        <h4 style={{marginBottom: '20px'}}>الانضمام لمجموعة</h4>
        <div style={{marginBottom: '15px'}}>
          <input
            className="form-control"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="أدخل كود المجموعة"
            style={{marginBottom: '15px', textAlign: 'center', letterSpacing: '5px'}}
          />
          <button 
            className="btn secondary"
            onClick={joinGroup}
            style={{width: '100%'}}
          >
            الانضمام للمجموعة
          </button>
        </div>
      </div>

      <div className="panel">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
          <h4 style={{margin: '0'}}>مجموعاتك ({userGroups.length})</h4>
        </div>
        
        {userGroups.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <div className="empty-state-text">لا توجد مجموعات</div>
            <div className="empty-state-subtext">
              أنشئ مجموعة جديدة أو انضم إلى مجموعة موجودة
            </div>
          </div>
        ) : (
          userGroups.map(group => (
            <div 
              key={group.id} 
              className="group-card"
              onClick={() => setActiveGroup(group.id)}
              style={{cursor: 'pointer'}}
            >
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                <div style={{flex: 1}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px'}}>
                    <h4 style={{margin: '0'}}>{group.name}</h4>
                    {group.createdBy === userKey && (
                      <span className="badge primary" style={{fontSize: '10px'}}>مالك</span>
                    )}
                  </div>
                  <div style={{color: 'var(--muted)', fontSize: '13px', marginBottom: '15px'}}>
                    {group.description}
                  </div>
                  <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
                    <div style={{color: 'var(--muted)', fontSize: '12px'}}>
                      <strong>{group.members?.length || 0}</strong> عضو
                    </div>
                    <div style={{color: 'var(--muted)', fontSize: '12px'}}>
                      الكود: <strong>{group.code}</strong>
                    </div>
                  </div>
                </div>
                <div style={{
                  background: 'linear-gradient(135deg, var(--accent), var(--secondary))',
                  color: 'white',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px'
                }}>
                  👥
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ProfileEditor({ userKey, db, setDb, uploadedImage, handleImageUpload, showToast }) {
  const [formData, setFormData] = useState({
    avatar: '',
    username: '',
    nickname: '',
    bio: '',
    status: 'online',
    studentType: 'جيد'
  });

  useEffect(() => {
    if (db.users[userKey]?.profile) {
      setFormData(db.users[userKey].profile);
    }
  }, [userKey, db]);

  const handleSave = () => {
    const updatedDb = { ...db };
    if (updatedDb.users[userKey]) {
      updatedDb.users[userKey].profile = formData;
      
      // إذا كان هناك صورة مرفوعة حديثاً
      if (uploadedImage) {
        updatedDb.users[userKey].profile.avatar = uploadedImage;
      }
      
      setDb(updatedDb);
      writeDB(updatedDb);
      localStorage.setItem('user_profile', JSON.stringify(formData));
      showToast('تم حفظ التغييرات بنجاح! 💾');
    }
  };

  const handleReset = () => {
    if (db.users[userKey]?.profile) {
      setFormData(db.users[userKey].profile);
    }
  };

  return (
    <div className="card">
      <h2>👤 الملف الشخصي</h2>
      
      <div className="panel">
        <div style={{textAlign: 'center', marginBottom: '30px'}}>
          <div className="profile-avatar-container" style={{width: '120px', height: '120px'}}>
            <img 
              src={uploadedImage || formData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.nickname || formData.username || 'User')}&size=128`}
              alt="Profile"
              className="profile-avatar"
            />
            <label className="avatar-upload">
              📷
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
              />
            </label>
          </div>
        </div>
        
        <div style={{marginBottom: '25px'}}>
          <label style={{display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--fg)'}}>
            الاسم المستعار
          </label>
          <input
            className="form-control"
            value={formData.nickname}
            onChange={(e) => setFormData({...formData, nickname: e.target.value})}
            placeholder="الاسم الذي سيراه الآخرون"
            style={{marginBottom: '20px'}}
          />
          
          <label style={{display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--fg)'}}>
            اسم المستخدم
          </label>
          <input
            className="form-control"
            value={formData.username}
            onChange={(e) => setFormData({...formData, username: e.target.value})}
            placeholder="@username"
            style={{marginBottom: '20px'}}
          />
          
          <label style={{display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--fg)'}}>
            النبذة الشخصية
          </label>
          <textarea
            className="form-control"
            value={formData.bio}
            onChange={(e) => setFormData({...formData, bio: e.target.value})}
            placeholder="اكتب عن نفسك..."
            rows="4"
            style={{marginBottom: '20px'}}
          />
          
          <label style={{display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--fg)'}}>
            الحالة
          </label>
          <select
            className="form-control"
            value={formData.status}
            onChange={(e) => setFormData({...formData, status: e.target.value})}
            style={{marginBottom: '25px'}}
          >
            <option value="online">ArcadiaPoints Online</option>
            <option value="offline">ArcadiaPoints Offline</option>
            <option value="away">مشغول</option>
            <option value="busy">غير متاح</option>
          </select>
          
          {db.users[userKey]?.userType === 'student' && (
            <>
              <label style={{display: 'block', marginBottom: '8px', fontWeight: '500', color: 'var(--fg)'}}>
                التصنيف الحالي
              </label>
              <div className={`student-type-badge type-${(formData.studentType || 'good').replace(' ', '-')}`} style={{marginBottom: '25px', display: 'inline-block'}}>
                {formData.studentType || 'جيد'}
              </div>
            </>
          )}
        </div>
        
        <div style={{display: 'flex', gap: '15px'}}>
          <button 
            className="btn primary"
            onClick={handleSave}
            style={{flex: 1}}
          >
            💾 حفظ التغييرات
          </button>
          <button 
            className="btn"
            onClick={handleReset}
            style={{flex: 1}}
          >
            ↩️ إعادة تعيين
          </button>
        </div>
      </div>
    </div>
  );
}

function AchievementsManager({ db, userKey, showToast }) {
  const user = db.users[userKey];
  const allAchievements = db.achievements || [];
  const userAchievements = user?.achievements || [];

  const getAchievementProgress = (achievementId) => {
    const user = db.users[userKey];
    if (!user) return 0;

    switch (achievementId) {
      case 'beginner':
        const completedTasks = (user.tasks || []).filter(t => t.completed).length;
        return Math.min(completedTasks / 5 * 100, 100);
      
      case 'star':
        return Math.min((user.points || 0) / 100 * 100, 100);
      
      case 'organizer':
        return Math.min((user.streak || 0) / 7 * 100, 100);
      
      case 'hard_worker':
        const completedTasksHard = (user.tasks || []).filter(t => t.completed).length;
        return Math.min(completedTasksHard / 20 * 100, 100);
      
      case 'excellent':
        // محاكاة التقدم
        return Math.min((user.streak || 0) / 30 * 100, 100);
      
      default:
        return 0;
    }
  };

  return (
    <div className="card">
      <h2>🏆 التكريمات</h2>
      
      <div className="panel">
        <div style={{textAlign: 'center', marginBottom: '30px'}}>
          <div style={{
            fontSize: '48px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, gold, orange, gold)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: '10px'
          }}>
            {userAchievements.length} / {allAchievements.length}
          </div>
          <div style={{color: 'var(--muted)', fontSize: '14px'}}>التكريمات المكتسبة</div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '20px'
        }}>
          {allAchievements.map(achievement => {
            const isUnlocked = userAchievements.includes(achievement.id);
            const progress = getAchievementProgress(achievement.id);
            
            return (
              <div 
                key={achievement.id}
                style={{
                  textAlign: 'center',
                  padding: '25px',
                  background: isUnlocked ? 'rgba(16, 185, 129, 0.1)' : 'rgba(0,0,0,0.05)',
                  borderRadius: '16px',
                  border: `2px solid ${isUnlocked ? 'var(--success)' : 'var(--border)'}`,
                  opacity: isUnlocked ? 1 : 0.8,
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div className="achievement-badge" style={{
                  animation: isUnlocked ? 'float 4s ease-in-out infinite, rotate 20s linear infinite' : 'none',
                  filter: isUnlocked ? 'none' : 'grayscale(0.7)'
                }}>
                  {achievement.icon}
                </div>
                
                <h4 style={{margin: '15px 0 5px 0', fontSize: '16px'}}>{achievement.name}</h4>
                
                <p style={{color: 'var(--muted)', fontSize: '12px', marginBottom: '15px', lineHeight: '1.4'}}>
                  {achievement.description}
                </p>
                
                {!isUnlocked && progress > 0 && (
                  <div style={{marginBottom: '15px'}}>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{width: `${progress}%`}}
                      ></div>
                    </div>
                    <div style={{fontSize: '11px', color: 'var(--muted)', marginTop: '5px'}}>
                      {progress.toFixed(0)}% مكتمل
                    </div>
                  </div>
                )}
                
                <div style={{
                  display: 'inline-block',
                  padding: '6px 15px',
                  background: isUnlocked ? 'var(--success)' : 'var(--muted)',
                  color: white,
                  borderRadius: '20px',
                  fontSize: '11px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  {isUnlocked ? 'مكتسب' : 'غير مكتسب'}
                </div>
                
                {isUnlocked && (
                  <div style={{
                    marginTop: '10px',
                    color: 'var(--accent)',
                    fontWeight: '700',
                    fontSize: '12px'
                  }}>
                    +{achievement.points} نقطة
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Leaderboard({ rankedStudents, db, searchTerm }) {
  const [timeFilter, setTimeFilter] = useState('all'); // all, week, month

  const filteredStudents = rankedStudents.filter(student => {
    const matchesSearch = searchTerm === '' || 
      (student.profile?.nickname || student.name).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (student.studentType || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    if (timeFilter === 'all') return matchesSearch;
    
    const now = Date.now();
    const studentLastActivity = student.lastActivityDate || 0;
    
    if (timeFilter === 'week') {
      const weekAgo = now - (7 * 24 * 60 * 60 * 1000);
      return matchesSearch && studentLastActivity > weekAgo;
    }
    
    if (timeFilter === 'month') {
      const monthAgo = now - (30 * 24 * 60 * 60 * 1000);
      return matchesSearch && studentLastActivity > monthAgo;
    }
    
    return matchesSearch;
  });

  return (
    <div className="card">
      <h2>🏅 المتصدرين</h2>
      
      <div className="panel">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
          <div className="filter-buttons">
            <button 
              className={`filter-btn ${timeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setTimeFilter('all')}
            >
              الكل
            </button>
            <button 
              className={`filter-btn ${timeFilter === 'week' ? 'active' : ''}`}
              onClick={() => setTimeFilter('week')}
            >
              هذا الأسبوع
            </button>
            <button 
              className={`filter-btn ${timeFilter === 'month' ? 'active' : ''}`}
              onClick={() => setTimeFilter('month')}
            >
              هذا الشهر
            </button>
          </div>
          <div style={{color: 'var(--muted)', fontSize: '14px'}}>
            {filteredStudents.length} طالب
          </div>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🏆</div>
            <div className="empty-state-text">لا توجد بيانات</div>
            <div className="empty-state-subtext">
              {timeFilter !== 'all' ? 'لا يوجد طلاب نشطين في هذه الفترة' : 'لا توجد بيانات حالياً'}
            </div>
          </div>
        ) : (
          filteredStudents.map((student, index) => (
            <div 
              key={student.name}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '20px',
                marginBottom: '12px',
                background: index < 3 ? 'rgba(245, 158, 11, 0.1)' : 'var(--bg)',
                borderRadius: '14px',
                border: `2px solid ${index < 3 ? 'var(--warning)' : 'var(--border)'}`,
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{
                width: '45px',
                height: '45px',
                borderRadius: '50%',
                background: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : index === 2 ? '#CD7F32' : 'var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: index < 3 ? '#000' : 'var(--fg)',
                fontWeight: '800',
                marginLeft: '15px',
                fontSize: '16px',
                boxShadow: index < 3 ? '0 4px 15px rgba(0,0,0,0.2)' : 'none'
              }}>
                {index + 1}
              </div>
              
              <img 
                src={student.profile?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&size=64`}
                alt="Profile"
                style={{
                  width: '55px',
                  height: '55px',
                  borderRadius: '50%',
                  marginLeft: '15px',
                  border: '3px solid var(--bg)',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                }}
              />
              
              <div style={{flex: 1}}>
                <div style={{fontWeight: '700', fontSize: '16px', marginBottom: '5px'}}>
                  {student.profile?.nickname || student.name}
                </div>
                <div style={{color: 'var(--muted)', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '10px'}}>
                  <div className={`student-type-badge type-${(student.studentType || 'good').replace(' ', '-')}`} style={{padding: '2px 8px', fontSize: '10px'}}>
                    {student.studentType || 'جيد'}
                  </div>
                  <div>🔥 {student.streak || 0} يوم</div>
                </div>
              </div>
              
              <div style={{
                background: 'linear-gradient(135deg, var(--accent), var(--secondary))',
                color: 'white',
                padding: '10px 20px',
                borderRadius: '25px',
                fontWeight: '800',
                fontSize: '16px',
                boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)'
              }}>
                {student.points || 0} نقطة
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function MessagesManager({ db, setDb, userKey, userType, showToast }) {
  const [messageText, setMessageText] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  
  useEffect(() => {
    // جلب المحادثات من قاعدة البيانات
    const userMessages = db.messages?.filter(msg => 
      msg.sender === userKey || msg.receiver === userKey
    ) || [];
    
    // تجميع المحادثات
    const conversationMap = new Map();
    
    userMessages.forEach(msg => {
      const otherUser = msg.sender === userKey ? msg.receiver : msg.sender;
      if (!conversationMap.has(otherUser)) {
        conversationMap.set(otherUser, {
          user: otherUser,
          lastMessage: msg,
          unread: msg.receiver === userKey && !msg.read,
          messages: []
        });
      }
      const conv = conversationMap.get(otherUser);
      conv.messages.push(msg);
      if (msg.timestamp > conv.lastMessage.timestamp) {
        conv.lastMessage = msg;
      }
    });
    
    setConversations(Array.from(conversationMap.values()).sort((a, b) => 
      b.lastMessage.timestamp - a.lastMessage.timestamp
    ));
  }, [db.messages, userKey]);

  const sendMessage = () => {
    if (!messageText.trim() || !selectedUser) {
      showToast("الرجاء كتابة رسالة واختيار مستخدم");
      return;
    }

    const newMessage = {
      id: `msg_${Date.now()}`,
      sender: userKey,
      receiver: selectedUser,
      text: messageText.trim(),
      timestamp: Date.now(),
      read: false
    };

    const updatedDb = { ...db };
    updatedDb.messages = updatedDb.messages || [];
    updatedDb.messages.push(newMessage);
    setDb(updatedDb);
    writeDB(updatedDb);
    
    setMessageText("");
    showToast("تم إرسال الرسالة");
  };

  const markAsRead = (messageId) => {
    const updatedDb = { ...db };
    const message = updatedDb.messages.find(msg => msg.id === messageId);
    if (message && message.receiver === userKey) {
      message.read = true;
      setDb(updatedDb);
      writeDB(updatedDb);
    }
  };

  const getSelectedConversation = () => {
    if (!selectedUser) return [];
    return (db.messages || [])
      .filter(msg => 
        (msg.sender === userKey && msg.receiver === selectedUser) ||
        (msg.sender === selectedUser && msg.receiver === userKey)
      )
      .sort((a, b) => a.timestamp - b.timestamp);
  };

  // الحصول على المستخدمين المتاحين للدردشة
  const getAvailableUsers = () => {
    const users = Object.values(db.users || {})
      .filter(user => user.name !== userKey)
      .filter(user => {
        if (userType === 'parent') {
          // أولياء الأمور يمكنهم التواصل مع طلابهم المرتبطين فقط
          const parent = db.users[userKey];
          return parent?.linkedStudents?.includes(user.name);
        }
        return true;
      });
    
    return users;
  };

  return (
    <div className="card">
      <h2>💬 الرسائل</h2>
      
      <div style={{display: 'flex', gap: '20px', height: '500px'}}>
        {/* قائمة المحادثات */}
        <div style={{
          width: '300px',
          background: 'var(--card)',
          borderRadius: '12px',
          padding: '20px',
          overflowY: 'auto',
          border: '1px solid var(--border)'
        }}>
          <h4 style={{marginBottom: '20px', color: 'var(--fg)'}}>المحادثات</h4>
          
          {conversations.length === 0 ? (
            <div style={{textAlign: 'center', color: 'var(--muted)', padding: '40px 0'}}>
              <div style={{fontSize: '48px', marginBottom: '20px'}}>💭</div>
              <div>لا توجد محادثات بعد</div>
            </div>
          ) : (
            conversations.map(conv => (
              <div
                key={conv.user}
                style={{
                  padding: '15px',
                  marginBottom: '10px',
                  background: selectedUser === conv.user ? 'rgba(59, 130, 246, 0.1)' : 'var(--bg)',
                  borderRadius: '12px',
                  border: `2px solid ${selectedUser === conv.user ? 'var(--accent)' : 'var(--border)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  position: 'relative'
                }}
                onClick={() => setSelectedUser(conv.user)}
              >
                <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                  <img 
                    src={db.users[conv.user]?.profile?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.user)}&size=64`}
                    alt="Profile"
                    style={{
                      width: '45px',
                      height: '45px',
                      borderRadius: '50%',
                      objectFit: 'cover'
                    }}
                  />
                  <div style={{flex: 1}}>
                    <div style={{fontWeight: '600', fontSize: '14px'}}>
                      {db.users[conv.user]?.profile?.nickname || conv.user}
                    </div>
                    <div style={{
                      color: 'var(--muted)',
                      fontSize: '12px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: '180px'
                    }}>
                      {conv.lastMessage.text}
                    </div>
                  </div>
                  {conv.unread && (
                    <div style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: 'var(--accent)',
                      animation: 'pulse 2s infinite'
                    }} />
                  )}
                </div>
              </div>
            ))
          )}
          
          {/* قائمة المستخدمين المتاحين */}
          <div style={{marginTop: '30px'}}>
            <h5 style={{marginBottom: '15px', color: 'var(--muted)', fontSize: '14px'}}>مستخدمين للدردشة</h5>
            {getAvailableUsers().map(user => (
              <div
                key={user.name}
                style={{
                  padding: '12px',
                  marginBottom: '8px',
                  background: selectedUser === user.name ? 'rgba(59, 130, 246, 0.1)' : 'var(--bg)',
                  borderRadius: '10px',
                  border: `1px solid ${selectedUser === user.name ? 'var(--accent)' : 'var(--border)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}
                onClick={() => setSelectedUser(user.name)}
              >
                <img 
                  src={user.profile?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&size=64`}
                  alt="Profile"
                  style={{
                    width: '35px',
                    height: '35px',
                    borderRadius: '50%',
                    objectFit: 'cover'
                  }}
                />
                <div>
                  <div style={{fontWeight: '600', fontSize: '13px'}}>
                    {user.profile?.nickname || user.name}
                  </div>
                  <div style={{color: 'var(--muted)', fontSize: '11px'}}>
                    {user.userType === 'student' ? 'طالب' : 'ولي أمر'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* منطقة الدردشة */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--card)',
          borderRadius: '12px',
          border: '1px solid var(--border)',
          overflow: 'hidden'
        }}>
          {selectedUser ? (
            <>
              {/* رأس المحادثة */}
              <div style={{
                padding: '20px',
                borderBottom: '1px solid var(--border)',
                background: 'var(--bg)',
                display: 'flex',
                alignItems: 'center',
                gap: '15px'
              }}>
                <img 
                  src={db.users[selectedUser]?.profile?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedUser)}&size=64`}
                  alt="Profile"
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    objectFit: 'cover'
                  }}
                />
                <div>
                  <div style={{fontWeight: '700', fontSize: '16px'}}>
                    {db.users[selectedUser]?.profile?.nickname || selectedUser}
                  </div>
                  <div style={{color: 'var(--muted)', fontSize: '12px'}}>
                    {db.users[selectedUser]?.userType === 'student' ? 'طالب' : 'ولي أمر'}
                  </div>
                </div>
              </div>
              
              {/* الرسائل */}
              <div style={{
                flex: 1,
                padding: '20px',
                overflowY: 'auto',
                background: 'var(--bg)'
              }}>
                {getSelectedConversation().length === 0 ? (
                  <div style={{textAlign: 'center', color: 'var(--muted)', padding: '40px 0'}}>
                    <div style={{fontSize: '48px', marginBottom: '20px'}}>✉️</div>
                    <div>ابدأ محادثة جديدة</div>
                  </div>
                ) : (
                  getSelectedConversation().map(msg => {
                    const isSender = msg.sender === userKey;
                    return (
                      <div
                        key={msg.id}
                        style={{
                          marginBottom: '15px',
                          textAlign: isSender ? 'left' : 'right',
                          animation: 'fadeIn 0.3s ease-out'
                        }}
                        onClick={() => !msg.read && markAsRead(msg.id)}
                      >
                        <div style={{
                          display: 'inline-block',
                          maxWidth: '70%',
                          padding: '12px 18px',
                          background: isSender ? 'var(--accent)' : 'var(--card)',
                          color: isSender ? 'white' : 'var(--fg)',
                          borderRadius: isSender ? '18px 18px 0 18px' : '18px 18px 18px 0',
                          border: `1px solid ${isSender ? 'var(--accent)' : 'var(--border)'}`,
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}>
                          <div>{msg.text}</div>
                          <div style={{
                            fontSize: '10px',
                            color: isSender ? 'rgba(255,255,255,0.7)' : 'var(--muted)',
                            marginTop: '5px',
                            textAlign: 'right'
                          }}>
                            {new Date(msg.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                            {!msg.read && isSender && ' • لم تقرأ'}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              
              {/* حقل إرسال الرسالة */}
              <div style={{
                padding: '20px',
                borderTop: '1px solid var(--border)',
                background: 'var(--bg)'
              }}>
                <div style={{display: 'flex', gap: '10px'}}>
                  <input
                    className="form-control"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="اكتب رسالتك هنا..."
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    style={{flex: 1}}
                  />
                  <button 
                    className="btn primary"
                    onClick={sendMessage}
                    disabled={!messageText.trim()}
                    style={{minWidth: '100px'}}
                  >
                    إرسال
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: 'var(--muted)',
              textAlign: 'center',
              padding: '40px'
            }}>
              <div>
                <div style={{fontSize: '64px', marginBottom: '20px'}}>💬</div>
                <div style={{fontSize: '18px', marginBottom: '10px', fontWeight: '600'}}>
                  اختر محادثة للبدء
                </div>
                <div style={{fontSize: '14px'}}>
                  اختر من قائمة المحادثات أو ابدأ محادثة جديدة
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function NotificationsManager({ db, setDb, userKey, notificationSettings, showToast }) {
  const [notifications, setNotifications] = useState([]);
  
  useEffect(() => {
    // جلب إشعارات المستخدم
    const userNotifications = db.notifications?.filter(n => n.userId === userKey) || [];
    setNotifications(userNotifications.sort((a, b) => b.timestamp - a.timestamp));
  }, [db.notifications, userKey]);

  const markAsRead = (notificationId) => {
    const updatedDb = { ...db };
    const notification = updatedDb.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      setDb(updatedDb);
      writeDB(updatedDb);
    }
  };

  const markAllAsRead = () => {
    const updatedDb = { ...db };
    updatedDb.notifications = updatedDb.notifications.map(n => 
      n.userId === userKey ? { ...n, read: true } : n
    );
    setDb(updatedDb);
    writeDB(updatedDb);
    showToast("تم تحديد كل الإشعارات كمقروءة");
  };

  const deleteNotification = (notificationId) => {
    const updatedDb = { ...db };
    updatedDb.notifications = updatedDb.notifications.filter(n => n.id !== notificationId);
    setDb(updatedDb);
    writeDB(updatedDb);
  };

  const deleteAll = () => {
    if (!confirm("هل أنت متأكد من حذف كل الإشعارات؟")) return;
    const updatedDb = { ...db };
    updatedDb.notifications = updatedDb.notifications.filter(n => n.userId !== userKey);
    setDb(updatedDb);
    writeDB(updatedDb);
    showToast("تم حذف كل الإشعارات");
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'task_reminder': return '📝';
      case 'points_update': return '💰';
      case 'reward': return '🏆';
      case 'achievement': return '⭐';
      case 'streak': return '🔥';
      case 'message': return '💬';
      case 'group': return '👥';
      default: return '🔔';
    }
  };

  return (
    <div className="card">
      <h2>🔔 الإشعارات</h2>
      
      <div className="panel">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
          <div>
            <h4 style={{margin: '0'}}>إشعاراتك</h4>
            <div style={{color: 'var(--muted)', fontSize: '12px', marginTop: '5px'}}>
              {notifications.filter(n => !n.read).length} إشعار غير مقروء
            </div>
          </div>
          <div style={{display: 'flex', gap: '10px'}}>
            <button 
              className="btn info"
              onClick={markAllAsRead}
              disabled={notifications.filter(n => !n.read).length === 0}
            >
              تحديد الكل كمقروء
            </button>
            <button 
              className="btn danger"
              onClick={deleteAll}
              disabled={notifications.length === 0}
            >
              حذف الكل
            </button>
          </div>
        </div>

        {notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔕</div>
            <div className="empty-state-text">لا توجد إشعارات</div>
            <div className="empty-state-subtext">
              ستظهر الإشعارات هنا عند استلام أي تحديثات
            </div>
          </div>
        ) : (
          notifications.map(notification => (
            <div 
              key={notification.id}
              style={{
                padding: '20px',
                marginBottom: '12px',
                background: notification.read ? 'var(--bg)' : 'rgba(59, 130, 246, 0.1)',
                borderRadius: '14px',
                border: `2px solid ${notification.read ? 'var(--border)' : 'var(--accent)'}`,
                transition: 'all 0.3s ease',
                animation: notification.read ? 'none' : 'pulse 2s infinite',
                position: 'relative'
              }}
            >
              <div style={{display: 'flex', alignItems: 'flex-start', gap: '15px'}}>
                <div style={{
                  fontSize: '24px',
                  minWidth: '40px',
                  textAlign: 'center'
                }}>
                  {getNotificationIcon(notification.type)}
                </div>
                <div style={{flex: 1}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px'}}>
                    <div style={{fontWeight: '700', fontSize: '15px'}}>
                      {notification.title}
                    </div>
                    <div style={{color: 'var(--muted)', fontSize: '11px'}}>
                      {new Date(notification.timestamp).toLocaleDateString('ar-EG')}
                    </div>
                  </div>
                  <div style={{color: 'var(--fg)', fontSize: '13px', lineHeight: '1.5', marginBottom: '15px'}}>
                    {notification.message}
                  </div>
                  <div style={{display: 'flex', gap: '10px'}}>
                    {!notification.read && (
                      <button 
                        className="btn success"
                        onClick={() => markAsRead(notification.id)}
                        style={{padding: '5px 15px', fontSize: '12px'}}
                      >
                        ✓ تحديد كمقروء
                      </button>
                    )}
                    <button 
                      className="btn danger"
                      onClick={() => deleteNotification(notification.id)}
                      style={{padding: '5px 15px', fontSize: '12px'}}
                    >
                      🗑️ حذف
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function HelpCenter() {
  const [activeSection, setActiveSection] = useState('faq');
  
  const faqs = [
    {
      question: "كيف يمكنني ربط حساب الطالب مع ولي الأمر؟",
      answer: "1. اطلب من الطالب كود الربط المكون من 4 أرقام\n2. ادخل إلى قسم 'ربط حساب الطالب' في القائمة الجانبية\n3. أدخل الكود واضغط على زر الربط\n4. ستتمكن الآن من متابعة تقدم الطالب"
    },
    {
      question: "ما هو نظام الستريك وكيف يعمل؟",
      answer: "نظام الستريك يحسب الأيام المتتالية التي تقوم فيها بتسجيل الدخول وإكمال المهام. كلما زاد الستريك، زادت نقاط المكافآت والتكريمات التي تحصل عليها."
    },
    {
      question: "كيف يمكنني إنشاء مجموعة جديدة؟",
      answer: "1. ادخل إلى قسم 'المجموعات' في القائمة الجانبية\n2. اضغط على 'إنشاء مجموعة جديدة'\n3. أدخل اسم المجموعة ووصفها\n4. شارك كود المجموعة مع زملائك للانضمام"
    },
    {
      question: "ما هي أنواع التصنيفات للطلاب؟",
      answer: "المجتهد: ستريك 14+ يوم، 200+ نقطة، 15+ مهمة مكتملة\nالمنظم: ستريك 7+ أيام، 100+ نقطة، 10+ مهام\nالجيد: النشاط العادي\nالكسول: قلة النشاط\nالغائب: عدم النشاط لأكثر من أسبوع"
    }
  ];

  const contactMethods = [
    {
      type: "البريد الإلكتروني",
      value: "support@arcadiapoints.com",
      icon: "📧"
    },
    {
      type: "رقم الهاتف",
      value: "+966 55 123 4567",
      icon: "📱"
    },
    {
      type: "ساعات الدعم",
      value: "الأحد - الخميس: 8 ص - 5 م",
      icon: "🕒"
    }
  ];

  return (
    <div className="card">
      <h2>❓ مركز المساعدة</h2>
      
      <div className="panel">
        <div style={{display: 'flex', gap: '20px', marginBottom: '30px'}}>
          <button 
            className={`filter-btn ${activeSection === 'faq' ? 'active' : ''}`}
            onClick={() => setActiveSection('faq')}
            style={{padding: '12px 24px'}}
          >
            الأسئلة الشائعة
          </button>
          <button 
            className={`filter-btn ${activeSection === 'contact' ? 'active' : ''}`}
            onClick={() => setActiveSection('contact')}
            style={{padding: '12px 24px'}}
          >
            تواصل معنا
          </button>
          <button 
            className={`filter-btn ${activeSection === 'tutorials' ? 'active' : ''}`}
            onClick={() => setActiveSection('tutorials')}
            style={{padding: '12px 24px'}}
          >
            الدروس التعليمية
          </button>
        </div>

        {activeSection === 'faq' && (
          <div>
            <h4 style={{marginBottom: '20px', color: 'var(--fg)'}}>الأسئلة الشائعة</h4>
            {faqs.map((faq, index) => (
              <div 
                key={index}
                style={{
                  padding: '20px',
                  marginBottom: '15px',
                  background: 'var(--bg)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  transition: 'all 0.3s ease'
                }}
              >
                <div style={{fontWeight: '700', fontSize: '15px', marginBottom: '10px', color: 'var(--accent)'}}>
                  {faq.question}
                </div>
                <div style={{color: 'var(--fg)', fontSize: '13px', lineHeight: '1.6', whiteSpace: 'pre-line'}}>
                  {faq.answer}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeSection === 'contact' && (
          <div>
            <h4 style={{marginBottom: '20px', color: 'var(--fg)'}}>تواصل مع فريق الدعم</h4>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '20px',
              marginBottom: '30px'
            }}>
              {contactMethods.map((method, index) => (
                <div 
                  key={index}
                  style={{
                    padding: '25px',
                    background: 'var(--bg)',
                    borderRadius: '12px',
                    border: '1px solid var(--border)',
                    textAlign: 'center',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <div style={{fontSize: '32px', marginBottom: '15px'}}>{method.icon}</div>
                  <div style={{fontWeight: '700', fontSize: '15px', marginBottom: '8px'}}>
                    {method.type}
                  </div>
                  <div style={{color: 'var(--muted)', fontSize: '13px'}}>
                    {method.value}
                  </div>
                </div>
              ))}
            </div>
            
            <div style={{
              padding: '25px',
              background: 'rgba(59, 130, 246, 0.1)',
              borderRadius: '12px',
              border: '1px solid var(--accent)'
            }}>
              <h5 style={{marginBottom: '15px', color: 'var(--accent)'}}>نموذج الاتصال</h5>
              <div style={{marginBottom: '15px'}}>
                <input
                  className="form-control"
                  placeholder="اسمك"
                  style={{marginBottom: '15px'}}
                />
                <input
                  className="form-control"
                  placeholder="البريد الإلكتروني"
                  style={{marginBottom: '15px'}}
                />
                <select
                  className="form-control"
                  style={{marginBottom: '15px'}}
                >
                  <option value="">اختر نوع الاستفسار</option>
                  <option value="technical">مشكلة تقنية</option>
                  <option value="account">مشكلة في الحساب</option>
                  <option value="feature">اقتراح ميزة جديدة</option>
                  <option value="other">أخرى</option>
                </select>
                <textarea
                  className="form-control"
                  placeholder="اكتب رسالتك هنا..."
                  rows="4"
                  style={{marginBottom: '20px'}}
                />
                <button 
                  className="btn primary"
                  style={{width: '100%'}}
                >
                  إرسال الاستفسار
                </button>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'tutorials' && (
          <div>
            <h4 style={{marginBottom: '20px', color: 'var(--fg)'}}>الدروس التعليمية</h4>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '20px'
            }}>
              {[
                { title: "بداية الاستخدام", duration: "5 دقائق", icon: "🚀" },
                { title: "إدارة المهام", duration: "8 دقائق", icon: "📝" },
                { title: "نظام المجموعات", duration: "10 دقائق", icon: "👥" },
                { title: "الستريك والتكريمات", duration: "7 دقائق", icon: "🔥" },
                { title: "المتجر والنقاط", duration: "6 دقائق", icon: "🏪" },
                { title: "إعدادات الحساب", duration: "4 دقائق", icon: "⚙️" }
              ].map((tutorial, index) => (
                <div 
                  key={index}
                  style={{
                    padding: '25px',
                    background: 'var(--bg)',
                    borderRadius: '12px',
                    border: '1px solid var(--border)',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer'
                  }}
                  onClick={() => alert(`سيتم تشغيل درس: ${tutorial.title}`)}
                >
                  <div style={{display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px'}}>
                    <div style={{
                      fontSize: '32px',
                      width: '60px',
                      height: '60px',
                      background: 'rgba(59, 130, 246, 0.1)',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {tutorial.icon}
                    </div>
                    <div>
                      <div style={{fontWeight: '700', fontSize: '16px'}}>{tutorial.title}</div>
                      <div style={{color: 'var(--muted)', fontSize: '12px'}}>{tutorial.duration}</div>
                    </div>
                  </div>
                  <div style={{color: 'var(--muted)', fontSize: '13px'}}>
                    اضغط هنا لمشاهدة الدرس التعليمي
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AboutPage({ db }) {
  const [teamMembers, setTeamMembers] = useState([
    { name: "أحمد محمد", role: "مطور رئيسي", avatar: "👨‍💻" },
    { name: "سارة عبدالله", role: "مصممة واجهات", avatar: "👩‍🎨" },
    { name: "خالد إبراهيم", role: "مدير مشروع", avatar: "👨‍💼" },
    { name: "فاطمة علي", role: "اختبار الجودة", avatar: "👩‍🔬" }
  ]);

  const versionHistory = [
    { version: "1.2", date: "ديسمبر 2024", features: ["نظام المجموعات", "الستريك", "التصنيف الذكي", "واجهة محسنة"] },
    { version: "1.1", date: "نوفمبر 2024", features: ["نظام الرسائل", "المتجر", "الإشعارات"] },
    { version: "1.0", date: "أكتوبر 2024", features: ["النظام الأساسي", "المهام", "النقاط", "التكريمات"] }
  ];

  return (
    <div className="card">
      <h2>ℹ️ عن التطبيق</h2>
      
      <div className="panel">
        <div style={{textAlign: 'center', marginBottom: '30px'}}>
          <div style={{
            fontSize: '64px',
            marginBottom: '20px',
            animation: 'pulse 3s infinite'
          }}>
            🎯
          </div>
          <h3 style={{marginBottom: '10px', color: 'var(--fg)'}}>ArcadiaPoints</h3>
          <div style={{color: 'var(--muted)', fontSize: '14px', marginBottom: '20px'}}>
            نظام متكامل لإدارة نقاط الطلاب وتحفيزهم على الإنجاز
          </div>
          <div style={{
            display: 'inline-block',
            padding: '8px 20px',
            background: 'linear-gradient(135deg, var(--accent), var(--secondary))',
            color: 'white',
            borderRadius: '20px',
            fontWeight: '700',
            fontSize: '12px'
          }}>
            الإصدار {db.appSettings?.version || '1.2'}
          </div>
        </div>

        <div style={{marginBottom: '30px'}}>
          <h4 style={{marginBottom: '15px', color: 'var(--fg)'}}>مهمتنا</h4>
          <div style={{
            padding: '20px',
            background: 'var(--bg)',
            borderRadius: '12px',
            border: '1px solid var(--border)',
            color: 'var(--fg)',
            fontSize: '14px',
            lineHeight: '1.6'
          }}>
            نهدف في ArcadiaPoints إلى تحويل العملية التعليمية إلى تجربة تفاعلية محفزة، حيث يتمكن الطلاب من كسب النقاط وإكمال المهام والمشاركة في مجموعات تعاونية. نسعى لخلق بيئة تعليمية ممتعة وفعالة تساعد على تنمية مهارات الطلاب وتحفيزهم للإنجاز.
          </div>
        </div>

        <div style={{marginBottom: '30px'}}>
          <h4 style={{marginBottom: '15px', color: 'var(--fg)'}}>فريق التطوير</h4>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px'
          }}>
            {teamMembers.map((member, index) => (
              <div 
                key={index}
                style={{
                  padding: '20px',
                  background: 'var(--bg)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  textAlign: 'center',
                  transition: 'all 0.3s ease'
                }}
              >
                <div style={{
                  fontSize: '48px',
                  marginBottom: '15px',
                  animation: 'float 4s ease-in-out infinite'
                }}>
                  {member.avatar}
                </div>
                <div style={{fontWeight: '700', fontSize: '15px', marginBottom: '5px'}}>
                  {member.name}
                </div>
                <div style={{color: 'var(--muted)', fontSize: '12px'}}>
                  {member.role}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{marginBottom: '30px'}}>
          <h4 style={{marginBottom: '15px', color: 'var(--fg)'}}>تاريخ الإصدارات</h4>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
          }}>
            {versionHistory.map((version, index) => (
              <div 
                key={index}
                style={{
                  padding: '20px',
                  background: 'var(--bg)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  position: 'relative',
                  paddingRight: '70px'
                }}
              >
                <div style={{
                  position: 'absolute',
                  right: '20px',
                  top: '20px',
                  background: 'linear-gradient(135deg, var(--accent), var(--secondary))',
                  color: 'white',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                  fontSize: '14px'
                }}>
                  {version.version}
                </div>
                <div style={{fontWeight: '700', fontSize: '15px', marginBottom: '5px'}}>
                  الإصدار {version.version} - {version.date}
                </div>
                <div style={{color: 'var(--muted)', fontSize: '12px', marginBottom: '10px'}}>
                  الميزات الجديدة:
                </div>
                <div style={{display: 'flex', flexWrap: 'wrap', gap: '8px'}}>
                  {version.features.map((feature, idx) => (
                    <span 
                      key={idx}
                      style={{
                        padding: '4px 12px',
                        background: 'rgba(59, 130, 246, 0.1)',
                        color: 'var(--accent)',
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: '500'
                      }}
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{
          padding: '25px',
          background: 'linear-gradient(135deg, var(--accent), var(--secondary))',
          color: 'white',
          borderRadius: '12px',
          textAlign: 'center'
        }}>
          <h4 style={{marginBottom: '15px'}}>هل لديك فكرة أو اقتراح؟</h4>
          <p style={{marginBottom: '20px', fontSize: '14px'}}>
            نحن نرحب بآرائكم واقتراحاتكم لتطوير ArcadiaPoints
          </p>
          <button 
            className="btn"
            style={{
              background: 'white',
              color: 'var(--accent)',
              fontWeight: '700'
            }}
            onClick={() => alert("سيتم فتح نموذج الاقتراحات")}
          >
            شاركنا اقتراحك 💡
          </button>
        </div>
      </div>
    </div>
  );
}

function StoreManager({ storeCategory, setStoreCategory, userKey, db, setDb, showToast }) {
  const [items, setItems] = useState([]);
  const [userPoints, setUserPoints] = useState(0);

  useEffect(() => {
    // تحديث نقاط المستخدم
    if (db.users[userKey]) {
      setUserPoints(db.users[userKey].points || 0);
    }

    // تحميل العناصر حسب الفئة
    const storeItems = {
      'مكالمات': [
        { id: 1, name: '10 دقائق اتصال', price: 50, icon: '📞', description: 'اتصال لمدة 10 دقائق' },
        { id: 2, name: '30 دقيقة اتصال', price: 100, icon: '📱', description: 'اتصال لمدة 30 دقيقة' },
        { id: 3, name: 'ساعة اتصال', price: 150, icon: '⏰', description: 'اتصال لمدة ساعة كاملة' },
        { id: 4, name: 'باقة اتصال أسبوعية', price: 300, icon: '📅', description: 'اتصال غير محدود لمدة أسبوع' }
      ],
      'العاب': [
        { id: 5, name: 'ساعة لعب', price: 75, icon: '🎮', description: 'ساعة لعب إضافية' },
        { id: 6, name: 'باقة ألعاب يومية', price: 200, icon: '🎲', description: 'لعب غير محدود ليوم كامل' },
        { id: 7, name: 'لعبة جديدة', price: 500, icon: '🎯', description: 'شراء لعبة جديدة من اختيارك' },
        { id: 8, name: 'مشاركة في البطولة', price: 800, icon: '🏆', description: 'مشاركة في بطولة الألعاب' }
      ],
      'مكافآت': [
        { id: 9, name: 'وجبة سريعة', price: 150, icon: '🍔', description: 'وجبة من مطعم مفضل' },
        { id: 10, name: 'فيلم سينما', price: 250, icon: '🎬', description: 'تذكرة فيلم مع الفشار' },
        { id: 11, name: 'كتاب جديد', price: 300, icon: '📚', description: 'كتاب من اختيارك' },
        { id: 12, name: 'رحلة ترفيهية', price: 1000, icon: '✈️', description: 'تخطيط رحلة ترفيهية' }
      ],
      'خاصة': [
        { id: 13, name: 'إفطار مع المدرس', price: 400, icon: '☕', description: 'إفطار خاص مع المدرس' },
        { id: 14, name: 'يوم إجازة', price: 600, icon: '🏖️', description: 'يوم إجازة إضافي' },
        { id: 15, name: 'رحلة مدرسية', price: 800, icon: '🚌', description: 'رحلة مدرسية مجانية' },
        { id: 16, name: 'هدية تذكارية', price: 1200, icon: '🎁', description: 'هدية تذكارية مميزة' }
      ]
    };

    setItems(storeItems[storeCategory] || []);
  }, [storeCategory, db, userKey]);

  const purchaseItem = (item) => {
    if (userPoints < item.price) {
      showToast("نقاطك غير كافية لشراء هذا العنصر");
      return;
    }

    if (!confirm(`هل تريد شراء ${item.name} مقابل ${item.price} نقطة؟`)) {
      return;
    }

    const updatedDb = { ...db };
    
    // خصم النقاط
    updatedDb.users[userKey].points = userPoints - item.price;
    
    // إضافة العنصر للمشتريات
    updatedDb.users[userKey].purchases = updatedDb.users[userKey].purchases || [];
    updatedDb.users[userKey].purchases.push({
      ...item,
      purchasedAt: Date.now(),
      status: 'pending'
    });

    // إضافة إشعار
    updatedDb.notifications.push({
      id: Date.now(),
      userId: userKey,
      title: 'تمت عملية الشراء بنجاح! 🎉',
      message: `لقد اشتريت ${item.name} مقابل ${item.price} نقطة`,
      type: 'reward',
      timestamp: Date.now(),
      read: false
    });

    setDb(updatedDb);
    writeDB(updatedDb);
    setUserPoints(updatedDb.users[userKey].points);
    showToast(`تم شراء ${item.name} بنجاح!`);
  };

  const categories = ['مكالمات', 'العاب', 'مكافآت', 'خاصة'];

  return (
    <div className="card">
      <h2>🏪 متجر النقاط</h2>
      
      <div className="panel">
        <div style={{
          background: 'linear-gradient(135deg, var(--accent), var(--secondary))',
          color: 'white',
          padding: '25px',
          borderRadius: '12px',
          marginBottom: '25px',
          textAlign: 'center'
        }}>
          <div style={{fontSize: '14px', marginBottom: '10px'}}>رصيدك الحالي</div>
          <div style={{fontSize: '48px', fontWeight: '800', marginBottom: '10px'}}>
            {userPoints}
          </div>
          <div style={{fontSize: '14px'}}>نقطة</div>
        </div>

        <div style={{marginBottom: '25px'}}>
          <h4 style={{marginBottom: '15px', color: 'var(--fg)'}}>الفئات</h4>
          <div className="filter-buttons">
            {categories.map(category => (
              <button 
                key={category}
                className={`filter-btn ${storeCategory === category ? 'active' : ''}`}
                onClick={() => setStoreCategory(category)}
                style={{padding: '12px 20px'}}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '20px'
        }}>
          {items.map(item => (
            <div 
              key={item.id}
              style={{
                padding: '25px',
                background: 'var(--bg)',
                borderRadius: '12px',
                border: '1px solid var(--border)',
                textAlign: 'center',
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div style={{
                fontSize: '48px',
                marginBottom: '15px',
                animation: 'float 4s ease-in-out infinite'
              }}>
                {item.icon}
              </div>
              
              <div style={{fontWeight: '700', fontSize: '16px', marginBottom: '10px'}}>
                {item.name}
              </div>
              
              <div style={{color: 'var(--muted)', fontSize: '13px', marginBottom: '15px', minHeight: '40px'}}>
                {item.description}
              </div>
              
              <div style={{
                fontSize: '24px',
                fontWeight: '800',
                color: 'var(--accent)',
                marginBottom: '20px'
              }}>
                {item.price} نقطة
              </div>
              
              <button 
                className={`btn ${userPoints >= item.price ? 'primary' : 'danger'}`}
                onClick={() => purchaseItem(item)}
                disabled={userPoints < item.price}
                style={{width: '100%'}}
              >
                {userPoints >= item.price ? 'شراء الآن' : 'نقاط غير كافية'}
              </button>
              
              {userPoints < item.price && (
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  left: '10px',
                  background: 'var(--danger)',
                  color: 'white',
                  padding: '4px 10px',
                  borderRadius: '12px',
                  fontSize: '10px',
                  fontWeight: '700'
                }}>
                  تحتاج {item.price - userPoints} نقطة
                </div>
              )}
            </div>
          ))}
        </div>

        {items.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">🏪</div>
            <div className="empty-state-text">لا توجد عناصر في هذه الفئة</div>
            <div className="empty-state-subtext">
              اختر فئة أخرى لمشاهدة العناصر المتاحة
            </div>
          </div>
        )}

        <div style={{
          marginTop: '30px',
          padding: '20px',
          background: 'rgba(245, 158, 11, 0.1)',
          borderRadius: '12px',
          border: '1px solid var(--warning)'
        }}>
          <h5 style={{marginBottom: '10px', color: 'var(--warning)'}}>كيفية الحصول على المزيد من النقاط؟</h5>
          <div style={{color: 'var(--muted)', fontSize: '13px', lineHeight: '1.6'}}>
            • أكمل المهام اليومية والأسبوعية<br/>
            • احصل على تكريمات جديدة<br/>
            • حافظ على ستريكك اليومي<br/>
            • شارك في المسابقات والأنشطة<br/>
            • ساعد زملائك في المجموعات
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsModal({ 
  settingsOpen, 
  setSettingsOpen, 
  theme, 
  setTheme, 
  lang, 
  setLang, 
  customColors, 
  setCustomColors,
  notificationSettings,
  setNotificationSettings,
  doLogout,
  showToast,
  db,
  setDb,
  userKey
}) {
  const [activeTab, setActiveTab] = useState('appearance');
  const [colorPicker, setColorPicker] = useState(customColors.primary);
  const [selectedColorKey, setSelectedColorKey] = useState('primary');

  const themes = [
    { id: 'light', name: 'فاتح', icon: '☀️' },
    { id: 'dark', name: 'داكن', icon: '🌙' },
    { id: 'gray', name: 'رمادي', icon: '⚪' },
    { id: 'blue', name: 'أزرق', icon: '🔵' }
  ];

  const languages = [
    { id: 'ar', name: 'العربية', icon: '🇸🇦' },
    { id: 'en', name: 'English', icon: '🇺🇸' }
  ];

  const colorPresets = [
    { primary: '#3B82F6', secondary: '#8B5CF6', name: 'أزرق-بنفسجي' },
    { primary: '#10B981', secondary: '#059669', name: 'أخضر' },
    { primary: '#EF4444', secondary: '#DC2626', name: 'أحمر' },
    { primary: '#F59E0B', secondary: '#D97706', name: 'برتقالي' },
    { primary: '#8B5CF6', secondary: '#7C3AED', name: 'بنفسجي' },
    { primary: '#EC4899', secondary: '#DB2777', name: 'وردي' }
  ];

  const handleColorChange = (key, value) => {
    const newColors = { ...customColors, [key]: value };
    setCustomColors(newColors);
    showToast(`تم تغيير لون ${key}`);
  };

  const applyPreset = (preset) => {
    setCustomColors(preset);
    showToast(`تم تطبيق القالب ${preset.name}`);
  };

  const exportData = () => {
    const dataStr = JSON.stringify(db, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `arcadia_backup_${new Date().toISOString().slice(0,10)}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showToast('تم تصدير البيانات بنجاح 📥');
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedDb = JSON.parse(e.target.result);
        setDb(importedDb);
        writeDB(importedDb);
        showToast('تم استيراد البيانات بنجاح 📤');
      } catch (error) {
        showToast('خطأ في استيراد البيانات');
        console.error(error);
      }
    };
    reader.readAsText(file);
  };

  const resetData = () => {
    if (!confirm("هل أنت متأكد من إعادة تعيين جميع البيانات؟ هذا الإجراء لا يمكن التراجع عنه.")) {
      return;
    }

    if (!confirm("⚠️ تحذير: سيتم حذف جميع البيانات بما في ذلك المستخدمين والمهام والمجموعات. هل أنت متأكد تماماً؟")) {
      return;
    }

    const newDb = initializeDatabase();
    setDb(newDb);
    writeDB(newDb);
    
    localStorage.removeItem('ap_user');
    localStorage.removeItem('ap_theme');
    localStorage.removeItem('ap_lang');
    localStorage.removeItem('ap_colors');
    localStorage.removeItem('user_profile');
    
    showToast('تم إعادة تعيين جميع البيانات بنجاح 🔄');
    setTimeout(() => {
      window.location.reload();
    }, 2000);
  };

  const updateNotificationSetting = (key, value) => {
    setNotificationSettings(prev => ({
      ...prev,
      [key]: value
    }));
    showToast('تم تحديث إعدادات الإشعارات');
  };

  return (
    <div className="settings-modal">
      <div className="settings-content">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px'}}>
          <h2 style={{margin: '0', color: 'var(--fg)'}}>الإعدادات المتقدمة</h2>
          <button 
            onClick={() => setSettingsOpen(false)}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: 'var(--muted)',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            ✕
          </button>
        </div>

        <div style={{display: 'flex', gap: '20px', marginBottom: '30px', flexWrap: 'wrap'}}>
          {['appearance', 'notifications', 'data', 'account'].map(tab => (
            <button 
              key={tab}
              className={`filter-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
              style={{padding: '12px 20px'}}
            >
              {tab === 'appearance' && '🎨 المظهر'}
              {tab === 'notifications' && '🔔 الإشعارات'}
              {tab === 'data' && '💾 البيانات'}
              {tab === 'account' && '👤 الحساب'}
            </button>
          ))}
        </div>

        {activeTab === 'appearance' && (
          <div>
            <div style={{marginBottom: '30px'}}>
              <h4 style={{marginBottom: '15px', color: 'var(--fg)'}}>اختر السمة</h4>
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '15px'}}>
                {themes.map(t => (
                  <button
                    key={t.id}
                    className={`filter-btn ${theme === t.id ? 'active' : ''}`}
                    onClick={() => setTheme(t.id)}
                    style={{
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                  >
                    <span style={{fontSize: '24px'}}>{t.icon}</span>
                    <span>{t.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div style={{marginBottom: '30px'}}>
              <h4 style={{marginBottom: '15px', color: 'var(--fg)'}}>اختر اللغة</h4>
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '15px'}}>
                {languages.map(l => (
                  <button
                    key={l.id}
                    className={`filter-btn ${lang === l.id ? 'active' : ''}`}
                    onClick={() => setLang(l.id)}
                    style={{
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                  >
                    <span style={{fontSize: '24px'}}>{l.icon}</span>
                    <span>{l.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div style={{marginBottom: '30px'}}>
              <h4 style={{marginBottom: '15px', color: 'var(--fg)'}}>ألوان مخصصة</h4>
              <div style={{marginBottom: '20px'}}>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px'}}>
                  {Object.entries(customColors).map(([key, value]) => (
                    <div key={key} style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                      <div 
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '8px',
                          background: value,
                          border: '2px solid var(--border)',
                          cursor: 'pointer'
                        }}
                        onClick={() => {
                          setSelectedColorKey(key);
                          setColorPicker(value);
                        }}
                      />
                      <div style={{flex: 1}}>
                        <div style={{fontWeight: '500', fontSize: '13px'}}>
                          {key === 'primary' && 'اللون الأساسي'}
                          {key === 'secondary' && 'اللون الثانوي'}
                          {key === 'success' && 'لون النجاح'}
                          {key === 'danger' && 'لون الخطر'}
                          {key === 'warning' && 'لون التحذير'}
                        </div>
                        <div style={{color: 'var(--muted)', fontSize: '12px'}}>{value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{marginBottom: '25px'}}>
                <h5 style={{marginBottom: '10px', color: 'var(--fg)'}}>اختر لون:</h5>
                <input
                  type="color"
                  value={colorPicker}
                  onChange={(e) => {
                    setColorPicker(e.target.value);
                    handleColorChange(selectedColorKey, e.target.value);
                  }}
                  style={{
                    width: '100%',
                    height: '60px',
                    borderRadius: '12px',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                />
              </div>

              <div style={{marginBottom: '25px'}}>
                <h5 style={{marginBottom: '10px', color: 'var(--fg)'}}>قوالب جاهزة:</h5>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px'}}>
                  {colorPresets.map((preset, index) => (
                    <button
                      key={index}
                      onClick={() => applyPreset(preset)}
                      style={{
                        padding: '15px',
                        background: `linear-gradient(135deg, ${preset.primary}, ${preset.secondary})`,
                        border: 'none',
                        borderRadius: '12px',
                        color: 'white',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div>
            <h4 style={{marginBottom: '20px', color: 'var(--fg)'}}>إعدادات الإشعارات</h4>
            <div style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
              {Object.entries(notificationSettings).map(([key, value]) => (
                <div 
                  key={key}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '15px',
                    background: 'var(--bg)',
                    borderRadius: '12px',
                    border: '1px solid var(--border)'
                  }}
                >
                  <div>
                    <div style={{fontWeight: '500', fontSize: '14px'}}>
                      {key === 'taskReminders' && 'تذكيرات المهام'}
                      {key === 'motivationalMessages' && 'رسائل تحفيزية'}
                      {key === 'pointsUpdates' && 'تحديثات النقاط'}
                      {key === 'rewardAlerts' && 'تنبيهات المكافآت'}
                      {key === 'streakReminders' && 'تذكيرات الستريك'}
                    </div>
                    <div style={{color: 'var(--muted)', fontSize: '12px', marginTop: '5px'}}>
                      {key === 'taskReminders' && 'تذكير بالمهام القادمة والمنتهية'}
                      {key === 'motivationalMessages' && 'رسائل تحفيزية عشوائية'}
                      {key === 'pointsUpdates' && 'إشعارات عند تغيير النقاط'}
                      {key === 'rewardAlerts' && 'تنبيهات عند الحصول على مكافآت'}
                      {key === 'streakReminders' && 'تذكير بالمحافظة على الستريك'}
                    </div>
                  </div>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={(e) => updateNotificationSetting(key, e.target.checked)}
                      style={{display: 'none'}}
                    />
                    <span style={{
                      display: 'inline-block',
                      width: '50px',
                      height: '24px',
                      background: value ? 'var(--accent)' : 'var(--muted)',
                      borderRadius: '12px',
                      position: 'relative',
                      cursor: 'pointer'
                    }}>
                      <span style={{
                        position: 'absolute',
                        top: '2px',
                        left: value ? '28px' : '2px',
                        width: '20px',
                        height: '20px',
                        background: 'white',
                        borderRadius: '50%',
                        transition: 'all 0.3s ease'
                      }} />
                    </span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'data' && (
          <div>
            <h4 style={{marginBottom: '20px', color: 'var(--fg)'}}>إدارة البيانات</h4>
            <div style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
              <button 
                className="btn primary"
                onClick={exportData}
                style={{justifyContent: 'space-between'}}
              >
                <span>📥 تصدير البيانات</span>
                <span>يحمّل نسخة احتياطية</span>
              </button>
              
              <div style={{position: 'relative'}}>
                <button 
                  className="btn secondary"
                  style={{justifyContent: 'space-between', width: '100%'}}
                  onClick={() => document.getElementById('importFile').click()}
                >
                  <span>📤 استيراد البيانات</span>
                  <span>يحمّل من نسخة احتياطية</span>
                </button>
                <input
                  id="importFile"
                  type="file"
                  accept=".json"
                  onChange={importData}
                  style={{display: 'none'}}
                />
              </div>
              
              <div style={{
                padding: '20px',
                background: 'rgba(239, 68, 68, 0.1)',
                borderRadius: '12px',
                border: '1px solid var(--danger)',
                marginBottom: '20px'
              }}>
                <h5 style={{marginBottom: '10px', color: 'var(--danger)'}}>منطقة الخطر</h5>
                <p style={{color: 'var(--muted)', fontSize: '13px', marginBottom: '15px'}}>
                  إعادة التعيين ستحذف جميع البيانات بما في ذلك المستخدمين والمهام والمجموعات. هذا الإجراء لا يمكن التراجع عنه.
                </p>
                <button 
                  className="btn danger"
                  onClick={resetData}
                  style={{width: '100%'}}
                >
                  🗑️ إعادة تعيين جميع البيانات
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'account' && (
          <div>
            <h4 style={{marginBottom: '20px', color: 'var(--fg)'}}>إدارة الحساب</h4>
            {userKey && (
              <div style={{marginBottom: '25px'}}>
                <div style={{
                  padding: '20px',
                  background: 'var(--bg)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  marginBottom: '20px'
                }}>
                  <h5 style={{marginBottom: '15px', color: 'var(--fg)'}}>معلومات الحساب</h5>
                  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px'}}>
                    <div>
                      <div style={{color: 'var(--muted)', fontSize: '12px'}}>اسم المستخدم</div>
                      <div style={{fontWeight: '600'}}>{db.users[userKey]?.name}</div>
                    </div>
                    <div>
                      <div style={{color: 'var(--muted)', fontSize: '12px'}}>نوع الحساب</div>
                      <div style={{fontWeight: '600'}}>
                        {db.users[userKey]?.userType === 'student' ? 'طالب' : 'ولي أمر'}
                      </div>
                    </div>
                    <div>
                      <div style={{color: 'var(--muted)', fontSize: '12px'}}>البريد الإلكتروني</div>
                      <div style={{fontWeight: '600'}}>{db.users[userKey]?.email}</div>
                    </div>
                    <div>
                      <div style={{color: 'var(--muted)', fontSize: '12px'}}>كود المستخدم</div>
                      <div style={{fontWeight: '600'}}>{db.users[userKey]?.code}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <button 
              className="btn danger"
              onClick={() => {
                if (confirm("هل أنت متأكد من تسجيل الخروج؟")) {
                  doLogout();
                  setSettingsOpen(false);
                }
              }}
              style={{width: '100%', marginBottom: '15px'}}
            >
              🚪 تسجيل الخروج
            </button>
            
            <button 
              className="btn warning"
              onClick={() => {
                if (confirm("هل أنت متأكد من حذف الحساب؟ هذا الإجراء لا يمكن التراجع عنه.")) {
                  if (confirm("⚠️ تحذير: سيتم حذف جميع بياناتك بشكل دائم. هل أنت متأكد تماماً؟")) {
                    const updatedDb = { ...db };
                    delete updatedDb.users[userKey];
                    
                    // إزالة المستخدم من المجموعات
                    updatedDb.groups = updatedDb.groups?.map(group => ({
                      ...group,
                      members: group.members?.filter(member => member !== userKey)
                    })) || [];
                    
                    // إزالة الإشعارات
                    updatedDb.notifications = updatedDb.notifications?.filter(n => n.userId !== userKey) || [];
                    
                    setDb(updatedDb);
                    writeDB(updatedDb);
                    
                    localStorage.removeItem('ap_user');
                    localStorage.removeItem('user_profile');
                    
                    showToast('تم حذف الحساب بنجاح');
                    setTimeout(() => {
                      window.location.reload();
                    }, 2000);
                  }
                }
              }}
              style={{width: '100%'}}
            >
              🗑️ حذف الحساب
            </button>
          </div>
        )}

        <div style={{
          marginTop: '30px',
          paddingTop: '20px',
          borderTop: '1px solid var(--border)',
          textAlign: 'center',
          color: 'var(--muted)',
          fontSize: '12px'
        }}>
          ArcadiaPoints v{db.appSettings?.version || '1.2'} • © 2024 جميع الحقوق محفوظة
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [db, setDb] = useState(() => readDB());
  const [lang, setLang] = useState(localStorage.getItem("ap_lang") || "ar");
  const [theme, setTheme] = useState(localStorage.getItem("ap_theme") || "light");
  const [userKey, setUserKey] = useState(localStorage.getItem("ap_user") || null);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("student");
  const [view, setView] = useState("welcome");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [showSidebar, setShowSidebar] = useState(false);
  const [storeCategory, setStoreCategory] = useState('مكالمات');
  const [customColors, setCustomColors] = useState(() => {
    const saved = localStorage.getItem('ap_colors');
    return saved ? JSON.parse(saved) : {
      primary: '#3B82F6',
      secondary: '#8B5CF6', 
      success: '#10B981',
      danger: '#EF4444',
      warning: '#F59E0B'
    };
  });
  const [userType, setUserType] = useState(null);
  const [authMode, setAuthMode] = useState('welcome'); // welcome, login, signup
  const [studentCode, setStudentCode] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [notificationSettings, setNotificationSettings] = useState({
    taskReminders: true,
    motivationalMessages: true,
    pointsUpdates: true,
    rewardAlerts: true,
    streakReminders: true
  });
  const [userProfile, setUserProfile] = useState({
    avatar: '',
    username: '',
    nickname: '',
    bio: '',
    status: 'online',
    studentType: 'جيد'
  });
  const [activeGroup, setActiveGroup] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    status: 'all',
    points: 'all',
    date: 'all'
  });
  const [isSigningInWithGoogle, setIsSigningInWithGoogle] = useState(false);
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const announcementRef = useRef(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [authStep, setAuthStep] = useState('welcome'); // welcome, type, login, signup

  const t = (k) => (STR[lang] && STR[lang][k]) ? STR[lang][k] : k;

  // أنيميشن السكرول التلقائي المحسنة
  useEffect(() => {
    const interval = setInterval(() => {
      setAnnouncementIndex((prev) => 
        prev >= (db.appSettings?.announcements?.length || 1) - 1 ? 0 : prev + 1
      );
    }, 5000);
    
    return () => clearInterval(interval);
  }, [db.appSettings?.announcements]);

  // تحديث حالة الطالب حسب النشاط
  useEffect(() => {
    if (userKey && userType === 'student') {
      updateStudentType(userKey);
    }
  }, [userKey, userType, db.users[userKey]?.points, db.users[userKey]?.streak]);

  // تحديث الستريك اليومي
  useEffect(() => {
    if (userKey && userType === 'student') {
      updateDailyStreak(userKey);
    }
  }, []);

  // إعداد الثيم
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => { 
    localStorage.setItem("ap_theme", theme); 
    document.documentElement.setAttribute("data-theme", theme); 
  }, [theme]);

  useEffect(() => { localStorage.setItem("ap_lang", lang); }, [lang]);
  useEffect(() => { localStorage.setItem("ap_user", userKey || ""); }, [userKey]);
  useEffect(() => { 
    localStorage.setItem('ap_colors', JSON.stringify(customColors)); 
  }, [customColors]);

  useEffect(() => { 
    writeDB(db); 
  }, [db]);

  function showToast(msg, ms = 2000) { 
    setToast(msg); 
    setTimeout(() => setToast(""), ms); 
  }

  // تحديث نوع الطالب حسب النشاط
  function updateStudentType(userId) {
    const user = db.users[userId];
    if (!user || user.userType !== 'student') return;

    const points = user.points || 0;
    const tasksCompleted = (user.tasks || []).filter(t => t.completed).length;
    const streak = user.streak || 0;
    const lastActivity = user.lastActivityDate || Date.now();
    const daysSinceLastActivity = (Date.now() - lastActivity) / (1000 * 60 * 60 * 24);

    let studentType = 'جيد';

    if (daysSinceLastActivity > 7) {
      studentType = 'غائب';
    } else if (streak >= 14 && points >= 200 && tasksCompleted >= 15) {
      studentType = 'مجتهد';
    } else if (streak >= 7 && points >= 100 && tasksCompleted >= 10) {
      studentType = 'منظم';
    } else if (streak < 3 && points < 50 && tasksCompleted < 5) {
      studentType = 'كسول';
    } else if (streak >= 3 && points >= 50 && tasksCompleted >= 5) {
      studentType = 'جيد';
    }

    // تحديث نوع الطالب في قاعدة البيانات
    if (user.studentType !== studentType) {
      const updatedDb = { ...db };
      updatedDb.users[userId].studentType = studentType;
      updatedDb.users[userId].profile = updatedDb.users[userId].profile || {};
      updatedDb.users[userId].profile.studentType = studentType;
      
      // إضافة إشعار عند تغيير التصنيف
      if (user.studentType && user.studentType !== studentType) {
        updatedDb.notifications.push({
          id: Date.now(),
          userId: userId,
          title: 'تغيير في تصنيفك!',
          message: `تم تغيير تصنيفك من ${user.studentType} إلى ${studentType}`,
          type: 'points_update',
          timestamp: Date.now(),
          read: false
        });
      }
      
      setDb(updatedDb);
    }
  }

  // تحديث الستريك اليومي
  function updateDailyStreak(userId) {
    const user = db.users[userId];
    if (!user) return;

    const today = new Date().toDateString();
    const lastLogin = user.lastLoginDate;

    const updatedDb = { ...db };
    
    if (!lastLogin || lastLogin !== today) {
      if (lastLogin) {
        const lastLoginDate = new Date(lastLogin);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastLoginDate.toDateString() === yesterday.toDateString()) {
          // متابعة الستريك
          updatedDb.users[userId].streak = (user.streak || 0) + 1;
          showToast(`🔥 ستريك ${updatedDb.users[userId].streak} يوم!`);
        } else if (lastLoginDate.toDateString() !== today) {
          // قطع الستريك
          if (user.streak > 3) {
            showToast(`💔 تم قطع ستريك ${user.streak} أيام`);
          }
          updatedDb.users[userId].streak = 1;
        }
      } else {
        // أول مرة
        updatedDb.users[userId].streak = 1;
      }
      
      updatedDb.users[userId].lastLoginDate = today;
      updatedDb.users[userId].lastActivityDate = Date.now();
      setDb(updatedDb);
    }
  }

  // محاكاة تسجيل الدخول بـ Google
  async function handleGoogleSignIn() {
    setIsSigningInWithGoogle(true);
    try {
      // محاكاة تأخير الشبكة
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const googleUser = {
        id: 'google_' + Date.now(),
        name: 'مستخدم Google',
        email: 'user' + Date.now() + '@gmail.com',
        picture: `https://ui-avatars.com/api/?name=Google+User&background=${customColors.primary.slice(1)}&color=fff`
      };
      
      // التحقق إذا كان المستخدم موجود مسبقاً
      const existingUser = Object.values(db.users).find(u => u.email === googleUser.email);
      
      if (existingUser) {
        setUserKey(existingUser.name);
        setUserType(existingUser.userType);
        setAuthMode('welcome');
        showToast(`مرحباً بعودتك، ${existingUser.profile?.nickname || existingUser.name}`);
      } else {
        // إنشاء حساب جديد
        const newUser = {
          name: 'google_' + googleUser.id,
          email: googleUser.email,
          pwd: '', // لا حاجة لكلمة مرور مع Google
          role: 'student',
          userType: 'student',
          code: genStudentCode(),
          points: 0,
          tasks: [],
          friends: [],
          achievements: [],
          streak: 1,
          lastLoginDate: new Date().toDateString(),
          lastActivityDate: Date.now(),
          studentType: 'جيد',
          linkedParents: [],
          googleAccount: true,
          profile: {
            avatar: googleUser.picture,
            username: googleUser.name,
            nickname: googleUser.name,
            bio: 'طالب يستخدم حساب Google',
            status: 'online',
            studentType: 'جيد'
          }
        };
        
        const updatedDb = { ...db };
        updatedDb.users[newUser.name] = newUser;
        setDb(updatedDb);
        writeDB(updatedDb);
        
        setUserKey(newUser.name);
        setUserType(newUser.userType);
        setAuthMode('welcome');
        showToast('تم إنشاء حسابك بنجاح باستخدام Google!');
      }
    } catch (error) {
      showToast('حدث خطأ في تسجيل الدخول بـ Google');
      console.error(error);
    } finally {
      setIsSigningInWithGoogle(false);
    }
  }

  // رفع صورة الملف الشخصي
  function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
      // التحقق من حجم الصورة (أقل من 2MB)
      if (file.size > 2 * 1024 * 1024) {
        showToast('حجم الصورة كبير جداً (الحد الأقصى 2MB)');
        return;
      }
      
      // التحقق من نوع الصورة
      if (!file.type.match('image.*')) {
        showToast('الرجاء اختيار صورة فقط');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }

  // إنشاء حساب جديد
  function handleSignup() {
    if (!username.trim() || !email.trim() || !password.trim()) {
      showToast('الرجاء ملء جميع الحقول المطلوبة');
      return;
    }

    if (password !== confirmPassword) {
      showToast('كلمات المرور غير متطابقة');
      return;
    }

    if (password.length < 6) {
      showToast('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      showToast('البريد الإلكتروني غير صالح');
      return;
    }

    const key = username.trim().toLowerCase();
    if (db.users[key]) {
      showToast('اسم المستخدم موجود مسبقاً');
      return;
    }

    // التحقق من البريد الإلكتروني
    const emailExists = Object.values(db.users).some(u => u.email === email.trim());
    if (emailExists) {
      showToast('البريد الإلكتروني موجود مسبقاً');
      return;
    }

    const newUser = {
      name: key,
      email: email.trim(),
      pwd: password,
      role: userType,
      userType: userType,
      code: userType === 'student' ? genStudentCode() : genParentCode(),
      points: 0,
      tasks: [],
      friends: [],
      achievements: [],
      streak: 1,
      lastLoginDate: new Date().toDateString(),
      lastActivityDate: Date.now(),
      studentType: userType === 'student' ? 'جيد' : undefined,
      linkedStudents: userType === 'parent' ? [] : undefined,
      linkedParents: userType === 'student' ? [] : undefined,
      profile: {
        avatar: '',
        username: key,
        nickname: username.trim(),
        bio: userType === 'student' ? 'طالب جديد في ArcadiaPoints 🎯' : 'ولي أمر جديد 👨‍👩‍👧‍👦',
        status: 'online',
        studentType: userType === 'student' ? 'جيد' : undefined
      }
    };

    const updatedDb = { ...db };
    updatedDb.users[key] = newUser;
    setDb(updatedDb);
    writeDB(updatedDb);

    setUserKey(key);
    setUserType(userType);
    setAuthMode('welcome');
    
    setUsername("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    
    showToast(`مرحباً بك ${username.trim()}! تم إنشاء حسابك بنجاح`);
  }

  // تسجيل الدخول
  function handleLogin() {
    if (!username.trim() || !password.trim()) {
      showToast('الرجاء إدخال اسم المستخدم وكلمة المرور');
      return;
    }

    const key = username.trim().toLowerCase();
    const user = db.users[key];
    
    if (!user) {
      // البحث بالبريد الإلكتروني
      const userByEmail = Object.values(db.users).find(u => u.email === key);
      if (userByEmail) {
        if (userByEmail.pwd === password) {
          handleSuccessfulLogin(userByEmail);
          return;
        }
      }
      showToast('اسم المستخدم أو البريد الإلكتروني غير صحيح');
      return;
    }

    if (user.pwd !== password) {
      showToast('كلمة المرور غير صحيحة');
      return;
    }

    handleSuccessfulLogin(user);
  }

  function handleSuccessfulLogin(user) {
    setUserKey(user.name);
    setUserType(user.userType);
    setAuthMode('welcome');
    
    // تحديث تاريخ آخر تسجيل دخول ونشاط
    const updatedDb = { ...db };
    updatedDb.users[user.name].lastLoginDate = new Date().toDateString();
    updatedDb.users[user.name].lastActivityDate = Date.now();
    
    // تحديث الستريك
    updateDailyStreak(user.name);
    
    setDb(updatedDb);
    writeDB(updatedDb);
    
    showToast(`مرحباً بعودتك، ${user.profile?.nickname || user.name}`);
    
    // مسح حقول الدخول
    setUsername("");
    setPassword("");
    setEmail("");
  }

  function doLogout() { 
    setUserKey(null); 
    setUserType(null);
    setAuthMode('welcome');
    setView('welcome');
    showToast('تم تسجيل الخروج بنجاح'); 
  }

  // نظام الربط بين ولي الأمر والطالب
  function linkStudent() {
    if (!userKey || !studentCode) {
      showToast('الرجاء إدخال كود الطالب');
      return;
    }

    const copy = { ...db };
    const student = Object.values(copy.users).find(u => 
      u.code === studentCode && u.userType === 'student'
    );

    if (!student) {
      showToast('كود الطالب غير صحيح');
      return;
    }

    if (copy.users[userKey].linkedStudents?.includes(student.name)) {
      showToast('الطالب مرتبط مسبقاً');
      return;
    }

    // ربط الطالب بولي الأمر
    copy.users[userKey].linkedStudents = copy.users[userKey].linkedStudents || [];
    copy.users[userKey].linkedStudents.push(student.name);
    
    // ربط ولي الأمر بالطالب
    student.linkedParents = student.linkedParents || [];
    student.linkedParents.push(userKey);

    // إضافة إشعار للطالب
    copy.notifications.push({
      id: Date.now(),
      userId: student.name,
      title: 'تم ربط حساب ولي الأمر',
      message: `تم ربط حساب ولي الأمر "${copy.users[userKey].profile?.nickname || userKey}" بحسابك`,
      type: 'points_update',
      timestamp: Date.now(),
      read: false
    });

    // إضافة إشعار لولي الأمر
    copy.notifications.push({
      id: Date.now() + 1,
      userId: userKey,
      title: 'تم ربط حساب الطالب',
      message: `تم ربط حساب الطالب "${student.profile?.nickname || student.name}" بحسابك`,
      type: 'points_update',
      timestamp: Date.now(),
      read: false
    });

    setDb(copy);
    writeDB(copy);
    setStudentCode("");
    showToast('تم الربط مع الطالب بنجاح! 🎉');
  }

  // إضافة مهمة جديدة
  function addTask(name, pts, pub) {
    if (!userKey) return showToast('الرجاء تسجيل الدخول');
    if (!name || !pts) return showToast('الرجاء ملء جميع الحقول');
    if (pts > 15) return showToast('الحد الأقصى للنقاط هو 15');

    const copy = { ...db };
    copy.users[userKey].tasks = copy.users[userKey].tasks || [];
    const taskId = Date.now();
    
    copy.users[userKey].tasks.push({ 
      id: taskId, 
      name, 
      points: parseInt(pts), 
      public: !!pub, 
      completed: false,
      createdAt: Date.now(),
      deadline: Date.now() + (7 * 24 * 60 * 60 * 1000) // أسبوع من الآن
    });

    // تحديث تاريخ النشاط
    copy.users[userKey].lastActivityDate = Date.now();

    // إضافة إشعار
    copy.notifications.push({
      id: Date.now(),
      userId: userKey,
      title: 'تمت إضافة مهمة جديدة',
      message: `تمت إضافة المهمة "${name}" بنجاح`,
      type: 'task_reminder',
      timestamp: Date.now(),
      read: false
    });

    setDb(copy); 
    writeDB(copy); 
    showToast('تمت إضافة المهمة بنجاح');
  }

  // إكمال المهمة
  function completeTask(id) {
    const copy = { ...db };
    const u = copy.users[userKey];
    const idx = u.tasks.findIndex(x => x.id === id);
    if (idx === -1) return;
    
    const tsk = u.tasks.splice(idx, 1)[0];
    u.points = (u.points || 0) + (tsk.points || 0);
    tsk.completed = true;
    tsk.completedAt = Date.now();

    // تحديث تاريخ النشاط
    u.lastActivityDate = Date.now();

    // التحقق من التكريمات
    checkAchievements(u);

    // إضافة إشعار
    copy.notifications.push({
      id: Date.now(),
      userId: userKey,
      title: 'مبروك! تم إكمال المهمة',
      message: `لقد ربحت ${tsk.points} نقطة لإكمال المهمة "${tsk.name}"`,
      type: 'points_update',
      timestamp: Date.now(),
      read: false
    });

    setDb(copy); 
    writeDB(copy); 
    showToast(`حصلت على ${tsk.points} نقطة! 🎉`);
  }

  // التحقق من التكريمات
  function checkAchievements(user) {
    const copy = { ...db };
    const achievements = copy.achievements || [];
    const userTasks = user.tasks || [];
    const completedTasks = userTasks.filter(t => t.completed);

    // تكريم المبتدئ
    if (completedTasks.length >= 5 && !user.achievements?.includes('beginner')) {
      user.achievements = user.achievements || [];
      user.achievements.push('beginner');
      user.points += 10;
      
      copy.notifications.push({
        id: Date.now(),
        userId: user.name,
        title: 'تهانينا! 🏅',
        message: 'لقد حصلت على تكريم "المبتدئ" لإكمال 5 مهام',
        type: 'reward',
        timestamp: Date.now(),
        read: false
      });
    }

    // تكريم النجم الصاعد
    if (user.points >= 100 && !user.achievements?.includes('star')) {
      user.achievements = user.achievements || [];
      user.achievements.push('star');
      user.points += 25;
      
      copy.notifications.push({
        id: Date.now(),
        userId: user.name,
        title: 'مذهل! ⭐',
        message: 'لقد حصلت على تكريم "النجم الصاعد" للوصول إلى 100 نقطة',
        type: 'reward',
        timestamp: Date.now(),
        read: false
      });
    }

    // تكريم المنظم
    if (user.streak >= 7 && !user.achievements?.includes('organizer')) {
      user.achievements = user.achievements || [];
      user.achievements.push('organizer');
      user.points += 30;
      
      copy.notifications.push({
        id: Date.now(),
        userId: user.name,
        title: 'رائع! 🗓️',
        message: 'لقد حصلت على تكريم "المنظم" للمحافظة على ستريك 7 أيام',
        type: 'reward',
        timestamp: Date.now(),
        read: false
      });
    }

    // تكريم المجتهد
    if (completedTasks.length >= 20 && !user.achievements?.includes('hard_worker')) {
      user.achievements = user.achievements || [];
      user.achievements.push('hard_worker');
      user.points += 40;
      
      copy.notifications.push({
        id: Date.now(),
        userId: user.name,
        title: 'ممتاز! 💪',
        message: 'لقد حصلت على تكريم "المجتهد" لإكمال 20 مهمة',
        type: 'reward',
        timestamp: Date.now(),
        read: false
      });
    }

    setDb(copy);
    writeDB(copy);
  }

  const rankedStudents = Object.values(db.users || {})
    .filter(u => u.userType === "student")
    .sort((a, b) => (b.points || 0) - (a.points || 0));

  // الحصول على القائمة الجانبية المناسبة
  const getSidebarMenu = () => {
    if (!userKey) return [];
    
    const user = db.users[userKey];
    if (user.userType === 'student') {
      return [
        { id: 'dashboard', label: 'لوحة التحكم', icon: '📊', animation: 'fadeInUp' },
        { id: 'tasks', label: 'المهام', icon: '📝', animation: 'slideInRight' },
        { id: 'store', label: 'المتجر', icon: '🏪', animation: 'bounceIn' },
        { id: 'groups', label: 'المجموعات', icon: '👥', animation: 'zoomIn' },
        { id: 'achievements', label: 'التكريمات', icon: '🏆', animation: 'pulse' },
        { id: 'leaderboard', label: 'المتصدرين', icon: '🏅', animation: 'tada' },
        { id: 'messages', label: 'الرسائل', icon: '💬', animation: 'fadeIn' },
        { id: 'notifications', label: 'الإشعارات', icon: '🔔', animation: 'shake' },
        { id: 'help', label: 'المساعدة', icon: '❓', animation: 'flipInX' },
        { id: 'about', label: 'عن التطبيق', icon: 'ℹ️', animation: 'lightSpeedIn' }
      ];
    } else {
      const hasLinkedStudents = user.linkedStudents && user.linkedStudents.length > 0;
      const baseMenu = [
        { id: 'dashboard', label: 'لوحة التحكم', icon: '📊', animation: 'fadeInUp' },
        { id: 'link-student', label: 'ربط حساب الطالب', icon: '🔗', animation: 'slideInRight' },
        { id: 'messages', label: 'الرسائل', icon: '💬', animation: 'fadeIn' },
        { id: 'leaderboard', label: 'المتصدرين', icon: '🏅', animation: 'tada' },
        { id: 'notifications', label: 'الإشعارات', icon: '🔔', animation: 'shake' },
        { id: 'help', label: 'المساعدة', icon: '❓', animation: 'flipInX' },
        { id: 'about', label: 'عن التطبيق', icon: 'ℹ️', animation: 'lightSpeedIn' }
      ];

      if (hasLinkedStudents) {
        baseMenu.splice(2, 0, 
          { id: 'student-tasks', label: 'مهام الطالب', icon: '📋', animation: 'slideInLeft' },
          { id: 'student-progress', label: 'تقدم الطالب', icon: '📈', animation: 'zoomIn' }
        );
      }

      return baseMenu;
    }
  };

  // صفحة المصادقة
  if (authMode !== 'welcome') {
    return (
      <div className="app-root" dir="rtl" lang={lang}>
        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          @keyframes slideInRight {
            from { opacity: 0; transform: translateX(30px); }
            to { opacity: 1; transform: translateX(0); }
          }
          
          @keyframes slideInLeft {
            from { opacity: 0; transform: translateX(-30px); }
            to { opacity: 1; transform: translateX(0); }
          }
          
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
          }
          
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
          }
          
          @keyframes gradient {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          
          .auth-container {
            min-height: 100vh;
            background: linear-gradient(135deg, ${customColors.primary} 0%, ${customColors.secondary} 50%, ${customColors.primary} 100%);
            background-size: 400% 400%;
            animation: gradient 15s ease infinite;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
          }
          
          .auth-card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            padding: 40px;
            border-radius: 24px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.2);
            width: 100%;
            max-width: 450px;
            animation: fadeIn 0.6s ease-out;
            border: 1px solid rgba(255, 255, 255, 0.2);
          }
          
          .auth-header {
            text-align: center;
            margin-bottom: 30px;
          }
          
          .logo-animation {
            animation: pulse 2s infinite, bounce 3s infinite;
            display: inline-block;
          }
          
          .auth-tabs {
            display: flex;
            margin-bottom: 30px;
            background: rgba(0,0,0,0.05);
            border-radius: 12px;
            padding: 5px;
            overflow: hidden;
          }
          
          .auth-tab {
            flex: 1;
            padding: 15px;
            border: none;
            background: transparent;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 500;
            transition: all 0.3s ease;
            font-size: 16px;
          }
          
          .auth-tab.active {
            background: white;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            color: ${customColors.primary};
          }
          
          .auth-form {
            animation: slideInRight 0.5s ease-out;
          }
          
          .form-group {
            margin-bottom: 20px;
          }
          
          .form-label {
            display: block;
            margin-bottom: 8px;
            color: #666;
            font-size: 14px;
            font-weight: 500;
          }
          
          .form-input {
            width: 100%;
            padding: 16px;
            border: 2px solid #e5e7eb;
            border-radius: 12px;
            font-size: 16px;
            transition: all 0.3s ease;
            background: white;
          }
          
          .form-input:focus {
            outline: none;
            border-color: ${customColors.primary};
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
          }
          
          .google-btn {
            width: 100%;
            padding: 16px;
            background: white;
            border: 2px solid #ddd;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
            cursor: pointer;
            font-weight: 500;
            transition: all 0.3s ease;
            margin-bottom: 20px;
            font-size: 16px;
          }
          
          .google-btn:hover {
            background: #f8f9fa;
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0,0,0,0.1);
            border-color: ${customColors.primary};
          }
          
          .user-type-select {
            display: flex;
            gap: 10px;
            margin-bottom: 20px;
          }
          
          .user-type-btn {
            flex: 1;
            padding: 20px;
            border: 2px solid #e5e7eb;
            background: white;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            font-size: 16px;
          }
          
          .user-type-btn:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 20px rgba(0,0,0,0.1);
          }
          
          .user-type-btn.active {
            border-color: ${customColors.primary};
            background: rgba(59, 130, 246, 0.1);
            color: ${customColors.primary};
          }
          
          .auth-footer {
            text-align: center;
            margin-top: 20px;
            color: #666;
          }
          
          .auth-link {
            color: ${customColors.primary};
            cursor: pointer;
            text-decoration: none;
            font-weight: 500;
          }
          
          .auth-link:hover {
            text-decoration: underline;
          }
          
          .divider {
            display: flex;
            align-items: center;
            margin: 20px 0;
            color: #666;
          }
          
          .divider::before,
          .divider::after {
            content: '';
            flex: 1;
            height: 1px;
            background: #e5e7eb;
          }
          
          .divider span {
            padding: 0 15px;
          }
          
          .welcome-step {
            text-align: center;
            animation: fadeIn 0.6s ease-out;
          }
          
          .welcome-buttons {
            display: flex;
            flexDirection: column;
            gap: 15px;
            marginTop: 30px;
          }
          
          .welcome-btn {
            padding: 18px;
            border: 2px solid ${customColors.primary};
            background: white;
            border-radius: 12px;
            cursor: pointer;
            transition: all 0.3s ease;
            fontSize: 16px;
            fontWeight: 500;
          }
          
          .welcome-btn.primary {
            background: ${customColors.primary};
            color: white;
          }
          
          .welcome-btn:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 20px rgba(0,0,0,0.15);
          }
          
          .auth-back-btn {
            background: none;
            border: none;
            color: ${customColors.primary};
            cursor: pointer;
            display: flex;
            align-items: center;
            gap: 8px;
            marginBottom: 20px;
            fontSize: 14px;
          }
          
          .auth-back-btn:hover {
            text-decoration: underline;
          }
        `}</style>
        
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-header">
              <h1 className="logo-animation" style={{color: customColors.primary, fontSize: '32px'}}>
                🎯 ArcadiaPoints
              </h1>
              <p style={{color: '#666', marginTop: '8px', fontSize: '14px'}}>
                الإصدار 1.2 - نظام النقاط المتكامل
              </p>
            </div>
            
            {authStep === 'welcome' ? (
              <div className="welcome-step">
                <h2 style={{marginBottom: '10px', color: '#333'}}>مرحباً بك! 👋</h2>
                <p style={{color: '#666', marginBottom: '30px'}}>
                  نظام متكامل لإدارة نقاط الطلاب وتحفيزهم على الإنجاز
                </p>
                <div className="welcome-buttons">
                  <button 
                    className="welcome-btn primary"
                    onClick={() => setAuthStep('login')}
                  >
                    تسجيل الدخول
                  </button>
                  <button 
                    className="welcome-btn"
                    onClick={() => setAuthStep('type')}
                  >
                    إنشاء حساب جديد
                  </button>
                  <button 
                    className="welcome-btn"
                    onClick={handleGoogleSignIn}
                    disabled={isSigningInWithGoogle}
                    style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'}}
                  >
                    {isSigningInWithGoogle ? (
                      <>جاري التسجيل...</>
                    ) : (
                      <>
                        <img 
                          src="https://www.google.com/favicon.ico" 
                          alt="Google" 
                          width="20" 
                          height="20"
                        />
                        تسجيل الدخول باستخدام Google
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : authStep === 'type' ? (
              <div className="auth-form">
                <button 
                  className="auth-back-btn"
                  onClick={() => setAuthStep('welcome')}
                >
                  ← رجوع
                </button>
                <h2 style={{marginBottom: '20px', color: '#333'}}>اختر نوع الحساب</h2>
                <div className="user-type-select">
                  <button 
                    className={`user-type-btn ${userType === 'student' ? 'active' : ''}`}
                    onClick={() => {
                      setUserType('student');
                      setAuthStep('signup');
                    }}
                  >
                    👨‍🎓 طالب
                  </button>
                  <button 
                    className={`user-type-btn ${userType === 'parent' ? 'active' : ''}`}
                    onClick={() => {
                      setUserType('parent');
                      setAuthStep('signup');
                    }}
                  >
                    👨‍👩‍👧‍👦 ولي أمر
                  </button>
                </div>
              </div>
            ) : authStep === 'login' ? (
              <div className="auth-form">
                <button 
                  className="auth-back-btn"
                  onClick={() => setAuthStep('welcome')}
                >
                  ← رجوع
                </button>
                <div className="auth-tabs">
                  <button 
                    className="auth-tab active"
                  >
                    تسجيل الدخول
                  </button>
                  <button 
                    className="auth-tab"
                    onClick={() => setAuthStep('type')}
                  >
                    إنشاء حساب
                  </button>
                </div>
                
                <button 
                  className="google-btn"
                  onClick={handleGoogleSignIn}
                  disabled={isSigningInWithGoogle}
                >
                  {isSigningInWithGoogle ? (
                    <>جاري التسجيل...</>
                  ) : (
                    <>
                      <img 
                        src="https://www.google.com/favicon.ico" 
                        alt="Google" 
                        width="20" 
                        height="20"
                        />
                      تسجيل الدخول باستخدام Google
                    </>
                  )}
                </button>
                
                <div className="divider">
                  <span>أو</span>
                </div>
                
                <div className="form-group">
                  <label className="form-label">اسم المستخدم أو البريد الإلكتروني</label>
                  <input
                    className="form-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="example@email.com"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">كلمة المرور</label>
                  <input
                    className="form-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
                
                <button 
                  className="welcome-btn primary"
                  onClick={handleLogin}
                  style={{width: '100%', marginTop: '10px'}}
                >
                  تسجيل الدخول
                </button>
              </div>
            ) : authStep === 'signup' && (
              <div className="auth-form">
                <button 
                  className="auth-back-btn"
                  onClick={() => setAuthStep('type')}
                >
                  ← رجوع
                </button>
                <div className="auth-tabs">
                  <button 
                    className="auth-tab"
                    onClick={() => setAuthStep('login')}
                  >
                    تسجيل الدخول
                  </button>
                  <button 
                    className="auth-tab active"
                  >
                    إنشاء حساب
                  </button>
                </div>
                
                <div className="form-group">
                  <label className="form-label">نوع الحساب</label>
                  <div className="user-type-select">
                    <button 
                      className={`user-type-btn ${userType === 'student' ? 'active' : ''}`}
                      onClick={() => setUserType('student')}
                      style={{padding: '12px'}}
                    >
                      👨‍🎓 طالب
                    </button>
                    <button 
                      className={`user-type-btn ${userType === 'parent' ? 'active' : ''}`}
                      onClick={() => setUserType('parent')}
                      style={{padding: '12px'}}
                    >
                      👨‍👩‍👧‍👦 ولي أمر
                    </button>
                  </div>
                </div>
                
                <div className="form-group">
                  <label className="form-label">اسم المستخدم</label>
                  <input
                    className="form-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="اختر اسم مستخدم فريد"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">البريد الإلكتروني</label>
                  <input
                    className="form-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@email.com"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">كلمة المرور</label>
                  <input
                    className="form-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="6 أحرف على الأقل"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">تأكيد كلمة المرور</label>
                  <input
                    className="form-input"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="أعد إدخال كلمة المرور"
                  />
                </div>
                
                <button 
                  className="welcome-btn primary"
                  onClick={handleSignup}
                  style={{width: '100%', marginTop: '10px'}}
                >
                  إنشاء حساب
                </button>
              </div>
            )}
            
            <div className="auth-footer">
              {authStep === 'login' ? (
                <p>
                  ليس لديك حساب؟{' '}
                  <span className="auth-link" onClick={() => setAuthStep('type')}>
                    أنشئ حساب جديد
                  </span>
                </p>
              ) : authStep === 'signup' ? (
                <p>
                  لديك حساب بالفعل؟{' '}
                  <span className="auth-link" onClick={() => setAuthStep('login')}>
                    سجل الدخول الآن
                  </span>
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-root" dir="rtl" lang={lang}>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 0 5px rgba(59, 130, 246, 0.5); }
          50% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.8); }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes shimmer {
          0% { background-position: -200px 0; }
          100% { background-position: 200px 0; }
        }
        
        @keyframes announcementSlide {
          0% { transform: translateX(100%); opacity: 0; }
          10% { transform: translateX(0); opacity: 1; }
          90% { transform: translateX(0); opacity: 1; }
          100% { transform: translateX(-100%); opacity: 0; }
        }
        
        @keyframes bounceIn {
          from { opacity: 0; transform: scale(0.3); }
          50% { transform: scale(1.05); }
          to { opacity: 1; transform: scale(1); }
        }
        
        @keyframes zoomIn {
          from { opacity: 0; transform: scale(0.5); }
          to { opacity: 1; transform: scale(1); }
        }
        
        @keyframes tada {
          0% { transform: scale(1); }
          10%, 20% { transform: scale(0.9) rotate(-3deg); }
          30%, 50%, 70%, 90% { transform: scale(1.1) rotate(3deg); }
          40%, 60%, 80% { transform: scale(1.1) rotate(-3deg); }
          100% { transform: scale(1) rotate(0); }
        }
        
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        
        @keyframes flipInX {
          from { transform: perspective(400px) rotate3d(1, 0, 0, 90deg); opacity: 0; }
          40% { transform: perspective(400px) rotate3d(1, 0, 0, -20deg); }
          60% { transform: perspective(400px) rotate3d(1, 0, 0, 10deg); opacity: 1; }
          80% { transform: perspective(400px) rotate3d(1, 0, 0, -5deg); }
          to { transform: perspective(400px); }
        }
        
        @keyframes lightSpeedIn {
          from { transform: translate3d(100%, 0, 0) skewX(-30deg); opacity: 0; }
          60% { transform: skewX(20deg); opacity: 1; }
          80% { transform: skewX(-5deg); }
          to { transform: translate3d(0, 0, 0); }
        }
        
        @keyframes gradientMove {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideInDown {
          from { transform: translateY(-100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        
        @keyframes heartbeat {
          0% { transform: scale(1); }
          25% { transform: scale(1.1); }
          50% { transform: scale(1); }
          75% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        
        :root {
          --bg: #ffffff;
          --card: #f8fafc;
          --fg: #1e293b;
          --border: #e2e8f0;
          --muted: #64748b;
          --radius: 16px;
          --accent: ${customColors.primary};
          --secondary: ${customColors.secondary};
          --success: ${customColors.success};
          --danger: ${customColors.danger};
          --warning: ${customColors.warning};
        }
        
        [data-theme="dark"] {
          --bg: #0f172a;
          --card: #1e293b;
          --fg: #f1f5f9;
          --border: #334155;
          --muted: #94a3b8;
        }
        
        [data-theme="gray"] {
          --bg: #f1f5f9;
          --card: #e2e8f0;
          --fg: #334155;
        }
        
        [data-theme="blue"] {
          --bg: #eff6ff;
          --card: #dbeafe;
          --fg: #1e40af;
        }
        
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: var(--bg);
          color: var(--fg);
          line-height: 1.6;
          overflow-x: hidden;
        }
        
        /* شريط الإعلانات المتحرك */
        .announcement-container {
          position: relative;
          width: 100%;
          overflow: hidden;
          background: linear-gradient(90deg, var(--accent), var(--secondary), var(--accent));
          background-size: 200% 100%;
          animation: gradientMove 3s ease infinite;
          border-radius: var(--radius);
          margin: 20px auto;
          max-width: 1200px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.1);
        }
        
        .announcement-track {
          display: flex;
          animation: announcementSlide 20s linear infinite;
          padding: 20px 0;
        }
        
        .announcement-item {
          flex: 0 0 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          color: white;
          font-weight: 600;
          font-size: 16px;
          padding: 0 40px;
          white-space: nowrap;
        }
        
        .announcement-progress {
          position: absolute;
          bottom: 0;
          left: 0;
          height: 3px;
          background: rgba(255,255,255,0.5);
          width: 100%;
          overflow: hidden;
        }
        
        .announcement-progress-bar {
          height: 100%;
          background: white;
          animation: announcementSlide 20s linear infinite;
        }
        
        .wrap {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
          animation: fadeIn 0.8s ease-out;
        }
        
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 25px 0;
          border-bottom: 2px solid var(--border);
          margin-bottom: 30px;
          animation: slideInDown 0.6s ease-out;
        }
        
        .logo {
          display: flex;
          align-items: center;
          gap: 15px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .logo:hover {
          transform: translateY(-3px);
        }
        
        .logo-icon {
          font-size: 40px;
          animation: float 6s ease-in-out infinite, pulseGlow 3s infinite;
          background: linear-gradient(135deg, var(--accent), var(--secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .logo-text {
          display: flex;
          flex-direction: column;
        }
        
        .logo-text h1 {
          font-size: 28px;
          background: linear-gradient(135deg, var(--accent), var(--secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin: 0;
          font-weight: 700;
        }
        
        .logo-text small {
          color: var(--muted);
          font-size: 12px;
          margin-top: 4px;
        }
        
        .user-menu {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        
        .user-avatar {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          border: 3px solid var(--accent);
          cursor: pointer;
          transition: all 0.3s ease;
          object-fit: cover;
          animation: heartbeat 2s infinite;
        }
        
        .user-avatar:hover {
          transform: scale(1.1) rotate(10deg);
          box-shadow: 0 8px 25px rgba(0,0,0,0.2);
        }
        
        .menu-toggle {
          background: linear-gradient(135deg, var(--accent), var(--secondary));
          color: white;
          border: none;
          width: 50px;
          height: 50px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 22px;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        }
        
        .menu-toggle:hover {
          transform: rotate(90deg) scale(1.1);
          box-shadow: 0 8px 25px rgba(0,0,0,0.3);
        }
        
        .sidebar {
          position: fixed;
          left: 0;
          top: 0;
          width: 300px;
          height: 100vh;
          background: var(--card);
          backdrop-filter: blur(10px);
          box-shadow: 5px 0 30px rgba(0,0,0,0.1);
          z-index: 1000;
          padding: 90px 25px 25px;
          animation: slideInLeft 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          overflow-y: auto;
          border-right: 1px solid var(--border);
        }
        
        .sidebar-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.5);
          backdrop-filter: blur(3px);
          z-index: 999;
          animation: fadeIn 0.3s ease-out;
        }
        
        .sidebar-header {
          text-align: center;
          margin-bottom: 30px;
          animation: fadeInUp 0.6s ease-out;
        }
        
        .sidebar-search {
          margin-bottom: 25px;
          animation: fadeInUp 0.7s ease-out;
        }
        
        .search-input {
          width: 100%;
          padding: 14px;
          border: 2px solid var(--border);
          border-radius: 12px;
          background: var(--bg);
          color: var(--fg);
          font-size: 15px;
          transition: all 0.3s ease;
          box-shadow: 0 2px 10px rgba(0,0,0,0.05);
        }
        
        .search-input:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
          transform: translateY(-2px);
        }
        
        .nav-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        
        .nav-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 18px;
          background: var(--bg);
          border: 2px solid var(--border);
          border-radius: 14px;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          opacity: 0;
          transform: translateX(-20px);
        }
        
        .nav-item.animated {
          opacity: 1;
          transform: translateX(0);
        }
        
        .nav-item:hover {
          transform: translateX(-10px) scale(1.02);
          border-color: var(--accent);
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.1));
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
        }
        
        .nav-item.active {
          background: linear-gradient(135deg, var(--accent), var(--secondary));
          color: white;
          border-color: transparent;
          transform: translateX(-10px);
          box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
        }
        
        .nav-label {
          font-weight: 500;
          font-size: 16px;
        }
        
        .nav-icon {
          font-size: 20px;
          transition: transform 0.3s ease;
        }
        
        .nav-item:hover .nav-icon {
          transform: scale(1.2) rotate(10deg);
        }
        
        .sidebar-footer {
          margin-top: 30px;
          padding-top: 25px;
          border-top: 1px solid var(--border);
          animation: fadeInUp 0.8s ease-out;
        }
        
        .main-content {
          min-height: calc(100vh - 200px);
          animation: fadeInUp 0.8s ease-out;
        }
        
        .grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 25px;
          margin-top: 25px;
        }
        
        @media (min-width: 1024px) {
          .grid {
            grid-template-columns: 1fr 380px;
          }
        }
        
        .card {
          background: var(--card);
          padding: 30px;
          border-radius: var(--radius);
          box-shadow: 0 15px 35px rgba(0,0,0,0.08);
          animation: fadeInUp 0.6s ease-out;
          border: 1px solid var(--border);
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          overflow: hidden;
          position: relative;
        }
        
        .card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.12);
        }
        
        .card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, var(--accent), var(--secondary));
          transform: scaleX(0);
          transition: transform 0.3s ease;
        }
        
        .card:hover::before {
          transform: scaleX(1);
        }
        
        .panel {
          background: var(--bg);
          padding: 25px;
          border-radius: 14px;
          margin-top: 20px;
          border: 1px solid var(--border);
          animation: fadeInUp 0.7s ease-out;
          box-shadow: 0 5px 20px rgba(0,0,0,0.05);
        }
        
        .btn {
          padding: 14px 28px;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          position: relative;
          overflow: hidden;
        }
        
        .btn::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 0;
          height: 0;
          border-radius: 50%;
          background: rgba(255,255,255,0.2);
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }
        
        .btn:hover::before {
          width: 300px;
          height: 300px;
        }
        
        .btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 30px rgba(0,0,0,0.15);
        }
        
        .btn:active {
          transform: translateY(-1px);
        }
        
        .btn.primary {
          background: linear-gradient(135deg, var(--accent), var(--secondary));
          color: white;
        }
        
        .btn.primary:hover {
          background: linear-gradient(135deg, var(--secondary), var(--accent));
        }
        
        .btn.secondary {
          background: linear-gradient(135deg, var(--secondary), #a855f7);
          color: white;
        }
        
        .btn.success {
          background: linear-gradient(135deg, var(--success), #34d399);
          color: white;
        }
        
        .btn.danger {
          background: linear-gradient(135deg, var(--danger), #dc2626);
          color: white;
        }
        
        .btn.warning {
          background: linear-gradient(135deg, var(--warning), #d97706);
          color: white;
        }
        
        .btn.info {
          background: linear-gradient(135deg, #0ea5e9, #3b82f6);
          color: white;
        }
        
        .profile-card {
          text-align: center;
          padding: 35px;
          position: relative;
          animation: zoomIn 0.8s ease-out;
        }
        
        .profile-avatar-container {
          position: relative;
          width: 140px;
          height: 140px;
          margin: 0 auto 25px;
          animation: float 6s ease-in-out infinite;
        }
        
        .profile-avatar {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          border: 5px solid var(--accent);
          object-fit: cover;
          box-shadow: 0 10px 30px rgba(0,0,0,0.2);
          transition: all 0.3s ease;
        }
        
        .profile-avatar:hover {
          transform: scale(1.05) rotate(5deg);
          box-shadow: 0 15px 40px rgba(0,0,0,0.3);
        }
        
        .avatar-upload {
          position: absolute;
          bottom: 5px;
          right: 5px;
          background: linear-gradient(135deg, var(--accent), var(--secondary));
          color: white;
          width: 45px;
          height: 45px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
          border: 3px solid var(--bg);
          box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        }
        
        .avatar-upload:hover {
          transform: scale(1.15) rotate(15deg);
          box-shadow: 0 8px 25px rgba(0,0,0,0.3);
        }
        
        .avatar-upload input {
          display: none;
        }
        
        .user-info {
          margin-bottom: 25px;
        }
        
        .user-name {
          font-size: 24px;
          font-weight: 700;
          margin-bottom: 5px;
          color: var(--fg);
          animation: fadeIn 1s ease-out;
        }
        
        .user-username {
          color: var(--muted);
          font-size: 14px;
          margin-bottom: 15px;
        }
        
        .student-type-badge {
          display: inline-block;
          padding: 8px 20px;
          border-radius: 25px;
          font-size: 13px;
          font-weight: 700;
          margin-top: 15px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          animation: pulseGlow 2s infinite;
          box-shadow: 0 5px 20px rgba(0,0,0,0.1);
          transition: all 0.3s ease;
        }
        
        .student-type-badge:hover {
          transform: scale(1.05);
          box-shadow: 0 8px 25px rgba(0,0,0,0.2);
        }
        
        .type-hard-worker { 
          background: linear-gradient(135deg, #10B981, #059669); 
          color: white; 
        }
        
        .type-organizer { 
          background: linear-gradient(135deg, #3B82F6, #1D4ED8); 
          color: white; 
        }
        
        .type-good { 
          background: linear-gradient(135deg, #8B5CF6, #7C3AED); 
          color: white; 
        }
        
        .type-lazy { 
          background: linear-gradient(135deg, #EF4444, #DC2626); 
          color: white; 
        }
        
        .type-absent { 
          background: linear-gradient(135deg, #6B7280, #4B5563); 
          color: white; 
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
          margin: 25px 0;
        }
        
        .stat-item {
          text-align: center;
          padding: 20px;
          background: var(--bg);
          border-radius: 12px;
          border: 1px solid var(--border);
          animation: fadeInUp 0.6s ease-out;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        
        .stat-item:hover {
          transform: translateY(-5px);
          border-color: var(--accent);
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
        }
        
        .stat-item::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, var(--accent), var(--secondary));
          transform: scaleX(0);
          transition: transform 0.3s ease;
        }
        
        .stat-item:hover::before {
          transform: scaleX(1);
        }
        
        .stat-value {
          font-size: 28px;
          font-weight: 800;
          margin-bottom: 5px;
          background: linear-gradient(135deg, var(--accent), var(--secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .stat-label {
          font-size: 12px;
          color: var(--muted);
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .streak-container {
          background: linear-gradient(135deg, #F59E0B, #D97706, #B45309);
          color: white;
          padding: 25px;
          border-radius: 16px;
          margin: 25px 0;
          position: relative;
          overflow: hidden;
          animation: shimmer 2s infinite linear, heartbeat 1.5s infinite;
          background-size: 400% 100%;
          box-shadow: 0 10px 30px rgba(245, 158, 11, 0.3);
        }
        
        .streak-container::before {
          content: '🔥';
          position: absolute;
          top: -20px;
          right: -20px;
          font-size: 80px;
          opacity: 0.2;
          transform: rotate(20deg);
        }
        
        .streak-value {
          font-size: 42px;
          font-weight: 900;
          text-align: center;
          margin-bottom: 10px;
          text-shadow: 0 2px 10px rgba(0,0,0,0.2);
        }
        
        .streak-label {
          text-align: center;
          font-size: 15px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        
        .task-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          margin-bottom: 12px;
          background: var(--bg);
          border-radius: 14px;
          border: 2px solid var(--border);
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          animation: slideInRight 0.5s ease-out;
          position: relative;
          overflow: hidden;
        }
        
        .task-item:hover {
          transform: translateX(8px);
          border-color: var(--accent);
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        
        .task-item::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(180deg, var(--accent), var(--secondary));
          transform: scaleY(0);
          transition: transform 0.3s ease;
        }
        
        .task-item:hover::before {
          transform: scaleY(1);
        }
        
        .task-actions {
          display: flex;
          gap: 10px;
        }
        
        .task-manager {
          margin-top: 25px;
        }
        
        .task-form {
          display: flex;
          gap: 12px;
          margin-bottom: 25px;
          flex-wrap: wrap;
          align-items: center;
        }
        
        .form-control {
          flex: 1;
          min-width: 200px;
          padding: 16px;
          border: 2px solid var(--border);
          border-radius: 12px;
          background: var(--bg);
          color: var(--fg);
          font-size: 15px;
          transition: all 0.3s ease;
        }
        
        .form-control:focus {
          outline: none;
          border-color: var(--accent);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
          transform: translateY(-2px);
        }
        
        .toast {
          position: fixed;
          bottom: 30px;
          right: 30px;
          background: linear-gradient(135deg, #1e293b, #0f172a);
          color: white;
          padding: 20px 30px;
          border-radius: 14px;
          box-shadow: 0 15px 35px rgba(0,0,0,0.3);
          z-index: 10000;
          animation: fadeInUp 0.3s ease-out, slideInRight 0.3s ease-out;
          max-width: 400px;
          font-weight: 500;
          border-left: 5px solid var(--accent);
        }
        
        .toast::before {
          content: '✨';
          margin-right: 10px;
        }
        
        .settings-modal {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.7);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          padding: 20px;
          animation: fadeIn 0.3s ease-out;
        }
        
        .settings-content {
          background: var(--card);
          padding: 35px;
          border-radius: 20px;
          max-width: 600px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          animation: slideInUp 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          box-shadow: 0 25px 50px rgba(0,0,0,0.3);
          border: 1px solid var(--border);
        }
        
        .group-card {
          background: var(--bg);
          padding: 25px;
          border-radius: 14px;
          border: 2px solid var(--border);
          margin-bottom: 15px;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          animation: fadeInUp 0.6s ease-out;
          position: relative;
          overflow: hidden;
        }
        
        .group-card:hover {
          border-color: var(--accent);
          transform: translateY(-5px);
          box-shadow: 0 15px 35px rgba(0,0,0,0.1);
        }
        
        .group-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, var(--accent), var(--secondary));
          transform: scaleX(0);
          transition: transform 0.3s ease;
        }
        
        .group-card:hover::before {
          transform: scaleX(1);
        }
        
        .group-code {
          background: linear-gradient(135deg, var(--accent), var(--secondary));
          color: white;
          padding: 10px 20px;
          border-radius: 25px;
          font-family: 'Courier New', monospace;
          cursor: pointer;
          transition: all 0.3s ease;
          font-weight: 600;
          box-shadow: 0 5px 15px rgba(59, 130, 246, 0.3);
        }
        
        .group-code:hover {
          background: linear-gradient(135deg, var(--secondary), var(--accent));
          transform: scale(1.05);
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4);
        }
        
        .achievement-badge {
          width: 90px;
          height: 90px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 36px;
          margin: 0 auto;
          background: linear-gradient(135deg, gold, orange, gold);
          color: black;
          animation: float 4s ease-in-out infinite, rotate 20s linear infinite;
          box-shadow: 0 10px 30px rgba(255, 215, 0, 0.4);
          position: relative;
          overflow: hidden;
        }
        
        .achievement-badge::before {
          content: '';
          position: absolute;
          top: -10px;
          left: -10px;
          right: -10px;
          bottom: -10px;
          background: linear-gradient(45deg, transparent, rgba(255,255,255,0.3), transparent);
          transform: rotate(45deg);
          animation: shimmer 2s infinite;
        }
        
        @keyframes slideInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes zoomOut {
          from { opacity: 1; transform: scale(1); }
          to { opacity: 0; transform: scale(0.5); }
        }
        
        .student-status {
          position: absolute;
          bottom: 10px;
          right: 10px;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          border: 2px solid var(--bg);
        }
        
        .status-online {
          background: var(--success);
          animation: pulse 2s infinite;
        }
        
        .status-offline {
          background: var(--muted);
        }
        
        .status-away {
          background: var(--warning);
          animation: pulse 3s infinite;
        }
        
        .status-busy {
          background: var(--danger);
          animation: pulse 1s infinite;
        }
        
        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid var(--border);
          border-top: 4px solid var(--accent);
          border-radius: 50%;
          animation: rotate 1s linear infinite;
          margin: 20px auto;
        }
        
        .empty-state {
          text-align: center;
          padding: 60px 20px;
          color: var(--muted);
          animation: fadeIn 0.8s ease-out;
        }
        
        .empty-state-icon {
          font-size: 64px;
          margin-bottom: 20px;
          opacity: 0.5;
          animation: float 4s ease-in-out infinite;
        }
        
        .empty-state-text {
          font-size: 18px;
          margin-bottom: 10px;
          font-weight: 600;
        }
        
        .empty-state-subtext {
          font-size: 14px;
          max-width: 300px;
          margin: 0 auto;
        }
        
        .progress-bar {
          width: 100%;
          height: 10px;
          background: var(--border);
          border-radius: 5px;
          overflow: hidden;
          margin: 10px 0;
        }
        
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--accent), var(--secondary));
          border-radius: 5px;
          transition: width 1s ease-out;
          position: relative;
          overflow: hidden;
        }
        
        .progress-fill::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
          animation: shimmer 2s infinite;
        }
        
        .filter-buttons {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }
        
        .filter-btn {
          padding: 10px 20px;
          border: 2px solid var(--border);
          background: var(--bg);
          border-radius: 25px;
          cursor: pointer;
          transition: all 0.3s ease;
          font-weight: 500;
          font-size: 14px;
        }
        
        .filter-btn:hover {
          border-color: var(--accent);
          transform: translateY(-2px);
        }
        
        .filter-btn.active {
          background: var(--accent);
          color: white;
          border-color: var(--accent);
        }
        
        .badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
          margin-left: 8px;
        }
        
        .badge.primary {
          background: rgba(59, 130, 246, 0.1);
          color: var(--accent);
        }
        
        .badge.success {
          background: rgba(16, 185, 129, 0.1);
          color: var(--success);
        }
        
        .badge.warning {
          background: rgba(245, 158, 11, 0.1);
          color: var(--warning);
        }
        
        .badge.danger {
          background: rgba(239, 68, 68, 0.1);
          color: var(--danger);
        }
        
        .tooltip {
          position: relative;
          cursor: help;
        }
        
        .tooltip:hover::after {
          content: attr(data-tooltip);
          position: absolute;
          bottom: 100%;
          left: 50%;
          transform: translateX(-50%);
          background: #1e293b;
          color: white;
          padding: 8px 12px;
          border-radius: 6px;
          font-size: 12px;
          white-space: nowrap;
          z-index: 1000;
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
          margin-bottom: 8px;
        }
        
        .tooltip:hover::before {
          content: '';
          position: absolute;
          bottom: 100%;
          left: 50%;
          transform: translateX(-50%);
          border: 6px solid transparent;
          border-top-color: #1e293b;
          margin-bottom: -4px;
          z-index: 1000;
        }
        
        .switch {
          position: relative;
          display: inline-block;
        }
      `}</style>

      {/* شريط الإعلانات المتحرك */}
      <div className="announcement-container">
        <div className="announcement-track">
          {db.appSettings?.announcements?.map((announcement, index) => (
            <div key={index} className="announcement-item">
              <span>✨</span>
              <span>{announcement}</span>
              <span>🚀</span>
            </div>
          ))}
        </div>
        <div className="announcement-progress">
          <div className="announcement-progress-bar"></div>
        </div>
      </div>

      <div className="wrap">
        {/* الهيدر */}
        <header className="header">
          <div className="logo" onClick={() => setView('dashboard')}>
            <div className="logo-icon">🎯</div>
            <div className="logo-text">
              <h1>ArcadiaPoints</h1>
              <small>الإصدار 1.2</small>
            </div>
          </div>
          
          <div className="user-menu">
            <button 
              className="menu-toggle"
              onClick={() => setShowSidebar(!showSidebar)}
            >
              {showSidebar ? '✕' : '☰'}
            </button>
            
            {userKey && (
              <img 
                src={db.users[userKey]?.profile?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(db.users[userKey]?.name || 'User')}&background=${customColors.primary.slice(1)}&color=fff&size=128`}
                alt="Profile"
                className="user-avatar"
                onClick={() => setView('profile')}
                title="الملف الشخصي"
              />
            )}
          </div>
        </header>

        {/* القائمة الجانبية */}
        {showSidebar && (
          <>
            <div className="sidebar-overlay" onClick={() => setShowSidebar(false)} />
            <div className="sidebar">
              <div className="sidebar-header">
                <h3 style={{marginBottom: '5px'}}>🎯 ArcadiaPoints</h3>
                <small style={{color: 'var(--muted)', fontSize: '12px'}}>الإصدار 1.2</small>
              </div>
              
              <div className="sidebar-search">
                <input
                  type="search"
                  className="search-input"
                  placeholder="🔍 ابحث في القوائم..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="nav-list">
                {getSidebarMenu()
                  .filter(item => 
                    searchTerm === '' || 
                    item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    item.id.includes(searchTerm.toLowerCase())
                  )
                  .map((item, index) => (
                    <div
                      key={item.id}
                      className={`nav-item ${view === item.id ? 'active' : ''} animated`}
                      onClick={() => {
                        setView(item.id);
                        setShowSidebar(false);
                      }}
                      style={{
                        animationDelay: `${index * 0.1}s`,
                        animationName: item.animation,
                        animationDuration: '0.6s',
                        animationFillMode: 'both'
                      }}
                    >
                      <span className="nav-label">{item.label}</span>
                      <span className="nav-icon">{item.icon}</span>
                    </div>
                ))}
              </div>
              
              <div className="sidebar-footer">
                <div 
                  className="nav-item"
                  onClick={() => {
                    setSettingsOpen(true);
                    setShowSidebar(false);
                  }}
                  style={{
                    animationDelay: '0.8s',
                    animationName: 'fadeInUp',
                    animationDuration: '0.6s',
                    animationFillMode: 'both'
                  }}
                >
                  <span className="nav-label">الإعدادات المتقدمة</span>
                  <span className="nav-icon">⚙️</span>
                </div>
                
                <div 
                  className="nav-item"
                  onClick={doLogout}
                  style={{
                    animationDelay: '0.9s',
                    animationName: 'fadeInUp',
                    animationDuration: '0.6s',
                    animationFillMode: 'both',
                    background: 'rgba(239, 68, 68, 0.1)',
                    borderColor: 'var(--danger)',
                    color: 'var(--danger)'
                  }}
                >
                  <span className="nav-label">تسجيل الخروج</span>
                  <span className="nav-icon">🚪</span>
                </div>
              </div>
              
              {/* معلومات إضافية */}
              {userKey && userType === 'student' && (
                <div style={{
                  marginTop: '30px',
                  animation: 'fadeInUp 1s ease-out',
                  borderTop: '1px solid var(--border)',
                  paddingTop: '20px'
                }}>
                  <h4 style={{marginBottom: '15px', fontSize: '14px', color: 'var(--muted)'}}>كود الطالب</h4>
                  <div 
                    className="group-code"
                    onClick={() => {
                      navigator.clipboard.writeText(db.users[userKey]?.code);
                      showToast('تم نسخ كود الطالب 📋');
                    }}
                    style={{width: '100%', textAlign: 'center'}}
                  >
                    {db.users[userKey]?.code}
                  </div>
                </div>
              )}
              
              {userKey && userType === 'parent' && db.users[userKey]?.linkedStudents?.length > 0 && (
                <div style={{
                  marginTop: '30px',
                  animation: 'fadeInUp 1s ease-out',
                  borderTop: '1px solid var(--border)',
                  paddingTop: '20px'
                }}>
                  <h4 style={{marginBottom: '15px', fontSize: '14px', color: 'var(--muted)'}}>
                    الطلاب المرتبطين ({db.users[userKey]?.linkedStudents?.length || 0})
                  </h4>
                  {db.users[userKey]?.linkedStudents?.map((student, index) => (
                    <div key={student} style={{
                      padding: '12px',
                      background: 'rgba(0,0,0,0.05)',
                      borderRadius: '10px',
                      marginBottom: '8px',
                      animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: db.users[student]?.profile?.status === 'online' ? 'var(--success)' : 'var(--muted)'
                      }} />
                      <div style={{flex: 1}}>
                        {db.users[student]?.profile?.nickname || student}
                      </div>
                      <div className="badge success">
                        {db.users[student]?.points || 0} نقطة
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* المحتوى الرئيسي */}
        <main className="main-content">
          <div className="grid">
            {/* المحتوى الأساسي */}
            <section>
              {view === 'dashboard' && (
                <div className="card">
                  <h2 style={{marginBottom: '20px', background: 'linear-gradient(135deg, var(--accent), var(--secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'}}>
                    لوحة التحكم الرئيسية
                  </h2>
                  <div className="panel">
                    <h3 style={{marginBottom: '15px'}}>مرحباً بك في ArcadiaPoints 1.2 🎉</h3>
                    <p style={{marginBottom: '20px', color: 'var(--muted)'}}>
                      استمتع بميزاتنا الجديدة والمحسنة لتحقيق أفضل تجربة تعليمية
                    </p>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                      gap: '15px',
                      marginTop: '25px'
                    }}>
                      <div style={{
                        padding: '20px',
                        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(139, 92, 246, 0.1))',
                        borderRadius: '12px',
                        border: '1px solid var(--border)',
                        textAlign: 'center',
                        transition: 'all 0.3s ease'
                      }}>
                        <div style={{fontSize: '32px', marginBottom: '10px'}}>👥</div>
                        <h4 style={{marginBottom: '5px'}}>نظام المجموعات</h4>
                        <p style={{fontSize: '12px', color: 'var(--muted)'}}>تعاون وتنافس مع زملائك</p>
                      </div>
                      
                      <div style={{
                        padding: '20px',
                        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(34, 197, 94, 0.1))',
                        borderRadius: '12px',
                        border: '1px solid var(--border)',
                        textAlign: 'center',
                        transition: 'all 0.3s ease'
                      }}>
                        <div style={{fontSize: '32px', marginBottom: '10px'}}>🔥</div>
                        <h4 style={{marginBottom: '5px'}}>نظام الستريك</h4>
                        <p style={{fontSize: '12px', color: 'var(--muted)'}}>حافظ على تقدمك اليومي</p>
                      </div>
                      
                      <div style={{
                        padding: '20px',
                        background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(251, 191, 36, 0.1))',
                        borderRadius: '12px',
                        border: '1px solid var(--border)',
                        textAlign: 'center',
                        transition: 'all 0.3s ease'
                      }}>
                        <div style={{fontSize: '32px', marginBottom: '10px'}}>📊</div>
                        <h4 style={{marginBottom: '5px'}}>تصنيف ذكي</h4>
                        <p style={{fontSize: '12px', color: 'var(--muted)'}}>مجتهد، منظم، جيد، كسول</p>
                      </div>
                      
                      <div style={{
                        padding: '20px',
                        background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(248, 113, 113, 0.1))',
                        borderRadius: '12px',
                        border: '1px solid var(--border)',
                        textAlign: 'center',
                        transition: 'all 0.3s ease'
                      }}>
                        <div style={{fontSize: '32px', marginBottom: '10px'}}>🔗</div>
                        <h4 style={{marginBottom: '5px'}}>ربط متطور</h4>
                        <p style={{fontSize: '12px', color: 'var(--muted)'}}>تواصل بين الطلاب وأولياء الأمور</p>
                      </div>
                    </div>
                    
                    <div style={{marginTop: '30px'}}>
                      <button 
                        className="btn primary"
                        onClick={() => setView(userType === 'student' ? 'tasks' : 'link-student')}
                        style={{width: '100%', padding: '18px'}}
                      >
                        بدء الاستخدام 🚀
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* نظام المهام */}
              {view === 'tasks' && userType === 'student' && (
                <TaskManager 
                  userKey={userKey}
                  db={db}
                  addTask={addTask}
                  completeTask={completeTask}
                  showToast={showToast}
                  setDb={setDb}
                />
              )}

              {/* نظام المجموعات */}
              {view === 'groups' && userType === 'student' && (
                <GroupsManager 
                  db={db}
                  setDb={setDb}
                  userKey={userKey}
                  showToast={showToast}
                  activeGroup={activeGroup}
                  setActiveGroup={setActiveGroup}
                />
              )}

              {/* الربط مع الطالب */}
              {view === 'link-student' && userType === 'parent' && (
                <div className="card">
                  <h2>🔗 ربط حساب الطالب</h2>
                  <div className="panel">
                    <div style={{marginBottom: '20px'}}>
                      <h4 style={{marginBottom: '10px'}}>كيفية الربط:</h4>
                      <ol style={{paddingRight: '20px', color: 'var(--muted)'}}>
                        <li style={{marginBottom: '8px'}}>اطلب من الطالب كود الربط المكون من 4 أرقام</li>
                        <li style={{marginBottom: '8px'}}>أدخل الكود في الحقل أدناه</li>
                        <li style={{marginBottom: '8px'}}>اضغط على زر الربط</li>
                        <li>ستتمكن من متابعة تقدم الطالب</li>
                      </ol>
                    </div>
                    
                    <div style={{marginBottom: '20px'}}>
                      <label style={{display: 'block', marginBottom: '8px', fontWeight: '500'}}>
                        كود الطالب (4 أرقام)
                      </label>
                      <input
                        className="form-control"
                        value={studentCode}
                        onChange={(e) => setStudentCode(e.target.value)}
                        placeholder="أدخل الأرقام الأربعة"
                        maxLength={4}
                        style={{textAlign: 'center', fontSize: '24px', letterSpacing: '10px'}}
                      />
                    </div>
                    
                    <button 
                      className="btn primary"
                      onClick={linkStudent}
                      style={{width: '100%', padding: '18px', fontSize: '18px'}}
                    >
                      🔗 ربط الطالب
                    </button>
                  </div>
                </div>
              )}

              {/* الملف الشخصي */}
              {view === 'profile' && (
                <ProfileEditor 
                  userKey={userKey}
                  db={db}
                  setDb={setDb}
                  uploadedImage={uploadedImage}
                  handleImageUpload={handleImageUpload}
                  showToast={showToast}
                />
              )}

              {/* التكريمات */}
              {view === 'achievements' && userType === 'student' && (
                <AchievementsManager 
                  db={db}
                  userKey={userKey}
                  showToast={showToast}
                />
              )}

              {/* المتصدرين */}
              {view === 'leaderboard' && (
                <Leaderboard 
                  rankedStudents={rankedStudents}
                  db={db}
                  searchTerm={searchTerm}
                />
              )}

              {/* الرسائل */}
              {view === 'messages' && (
                <MessagesManager 
                  db={db}
                  setDb={setDb}
                  userKey={userKey}
                  userType={userType}
                  showToast={showToast}
                />
              )}

              {/* الإشعارات */}
              {view === 'notifications' && (
                <NotificationsManager 
                  db={db}
                  setDb={setDb}
                  userKey={userKey}
                  notificationSettings={notificationSettings}
                  showToast={showToast}
                />
              )}

              {/* المساعدة */}
              {view === 'help' && (
                <HelpCenter />
              )}

              {/* عن التطبيق */}
              {view === 'about' && (
                <AboutPage db={db} />
              )}

              {/* المتجر */}
              {view === 'store' && userType === 'student' && (
                <StoreManager 
                  storeCategory={storeCategory}
                  setStoreCategory={setStoreCategory}
                  userKey={userKey}
                  db={db}
                  setDb={setDb}
                  showToast={showToast}
                />
              )}
            </section>

            {/* الشريط الجانبي */}
            <aside>
              {userKey ? (
                <div className="card profile-card">
                  <div className="profile-avatar-container">
                    <img 
                      src={uploadedImage || db.users[userKey]?.profile?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(db.users[userKey]?.name || 'User')}&background=${customColors.primary.slice(1)}&color=fff&size=256`}
                      alt="Profile"
                      className="profile-avatar"
                    />
                    <label className="avatar-upload" title="تغيير الصورة">
                      📷
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                      />
                    </label>
                    <div className={`status-${db.users[userKey]?.profile?.status || 'online'} student-status`}></div>
                  </div>
                  
                  <div className="user-info">
                    <h3 className="user-name">
                      {db.users[userKey]?.profile?.nickname || db.users[userKey]?.name}
                    </h3>
                    
                    <div className="user-username">
                      @{db.users[userKey]?.profile?.username || db.users[userKey]?.name}
                    </div>
                    
                    <div style={{
                      color: 'var(--muted)',
                      fontSize: '13px',
                      marginBottom: '10px'
                    }}>
                      {db.users[userKey]?.userType === 'student' ? 'طالب' : 'ولي أمر'}
                      {db.users[userKey]?.googleAccount && ' • حساب Google'}
                    </div>
                    
                    <div style={{
                      fontSize: '14px',
                      color: 'var(--fg)',
                      lineHeight: '1.6',
                      marginBottom: '15px',
                      maxHeight: '60px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {db.users[userKey]?.profile?.bio || 'لا يوجد وصف'}
                    </div>
                    
                    {userType === 'student' && (
                      <div className={`student-type-badge type-${(db.users[userKey]?.studentType || 'good').replace(' ', '-')}`}>
                        {db.users[userKey]?.studentType || 'جيد'}
                      </div>
                    )}
                  </div>
                  
                  <div className="stats-grid">
                    <div className="stat-item">
                      <div className="stat-value">{db.users[userKey]?.points || 0}</div>
                      <div className="stat-label">النقاط</div>
                    </div>
                    
                    <div className="stat-item">
                      <div className="stat-value">
                        {db.users[userKey]?.tasks?.filter(t => t.completed).length || 0}
                      </div>
                      <div className="stat-label">مهام مكتملة</div>
                    </div>
                    
                    <div className="stat-item">
                      <div className="stat-value">
                        {db.users[userKey]?.achievements?.length || 0}
                      </div>
                      <div className="stat-label">تكريمات</div>
                    </div>
                  </div>
                  
                  {userType === 'student' && db.users[userKey]?.streak > 0 && (
                    <div className="streak-container">
                      <div className="streak-value">
                        🔥 {db.users[userKey]?.streak || 0}
                      </div>
                      <div className="streak-label">يوم متتالي</div>
                    </div>
                  )}
                  
                  <button 
                    className="btn secondary"
                    onClick={() => setView('profile')}
                    style={{width: '100%', marginTop: '20px'}}
                  >
                    ✏️ تعديل الملف الشخصي
                  </button>
                </div>
              ) : (
                <div className="card" style={{textAlign: 'center', padding: '40px'}}>
                  <div style={{fontSize: '64px', marginBottom: '20px', opacity: '0.5'}}>👤</div>
                  <h3 style={{marginBottom: '10px'}}>مرحباً بك!</h3>
                  <p style={{color: 'var(--muted)', marginBottom: '25px'}}>
                    سجل الدخول للاستمتاع بجميع الميزات
                  </p>
                  <button 
                    className="btn primary"
                    onClick={() => setAuthMode('login')}
                    style={{width: '100%'}}
                  >
                    تسجيل الدخول
                  </button>
                </div>
              )}
            </aside>
          </div>
        </main>
      </div>

      {/* نافذة الإعدادات */}
      {settingsOpen && (
        <SettingsModal 
          settingsOpen={settingsOpen}
          setSettingsOpen={setSettingsOpen}
          theme={theme}
          setTheme={setTheme}
          lang={lang}
          setLang={setLang}
          customColors={customColors}
          setCustomColors={setCustomColors}
          notificationSettings={notificationSettings}
          setNotificationSettings={setNotificationSettings}
          doLogout={doLogout}
          showToast={showToast}
          db={db}
          setDb={setDb}
          userKey={userKey}
        />
      )}

      {/* Toast Notifications */}
      {toast && (
        <div className="toast">
          {toast}
        </div>
      )}
    </div>
  );
}