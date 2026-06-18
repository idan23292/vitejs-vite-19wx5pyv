import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  addDoc,
} from 'firebase/firestore';
import { db } from './firebase';

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [patients, setPatients] = useState([]);
  const [videos, setVideos] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const colors = [
    '#d1e7dd',
    '#fff3cd',
    '#cfe2f3',
    '#f8d7da',
    '#e2e3e5',
    '#fff0f5',
    '#e0f7fa',
  ];

  useEffect(() => {
    const unsubP = onSnapshot(collection(db, 'patients'), (snap) =>
      setPatients(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    const unsubV = onSnapshot(collection(db, 'videos'), (snap) =>
      setVideos(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return () => {
      unsubP();
      unsubV();
    };
  }, []);

  const toggleVideoAssignment = async (patientId, videoId, isAssigned) => {
    const patientRef = doc(db, 'patients', patientId);
    await updateDoc(patientRef, {
      assignedVideoIds: isAssigned ? arrayRemove(videoId) : arrayUnion(videoId),
    });
  };

  if (isAdmin) {
    return (
      <div dir="rtl" style={styles.container}>
        <h1>לוח ניהול של יולי</h1>
        <button onClick={() => setIsAdmin(false)} style={styles.backBtn}>
          חזרה לאפליקציה
        </button>
        <div style={styles.adminSection}>
          <h2>שיוך סרטונים</h2>
          {patients.map((p) => (
            <div key={p.id} style={styles.adminPatientCard}>
              <h3>{p.name}</h3>
              {videos.map((v) => (
                <label key={v.id} style={{ display: 'block', padding: '5px' }}>
                  <input
                    type="checkbox"
                    checked={p.assignedVideoIds?.includes(v.id)}
                    onChange={() =>
                      toggleVideoAssignment(
                        p.id,
                        v.id,
                        p.assignedVideoIds?.includes(v.id)
                      )
                    }
                  />
                  {v.title}
                </label>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!selectedPatient) {
    return (
      <div dir="rtl" style={styles.container}>
        <h1 style={styles.title}>שלום! איך קוראים לך?</h1>
        <div style={styles.patientGrid}>
          {patients.map((p, index) => (
            <button
              key={p.id}
              onClick={() => setSelectedPatient(p)}
              style={{
                ...styles.patientBtn,
                backgroundColor: colors[index % colors.length],
              }}
            >
              {p.name}
            </button>
          ))}
        </div>
        <button onClick={() => setIsAdmin(true)} style={styles.adminLink}>
          כניסת ניהול
        </button>
      </div>
    );
  }

  return (
    <div dir="rtl" style={styles.container}>
      <h1 style={styles.title}>איזה כיף שבאת, {selectedPatient.name}!</h1>
      <button onClick={() => setSelectedPatient(null)} style={styles.backBtn}>
        חזור לבחירת שם
      </button>
      <div style={styles.videoGrid}>
        {videos
          .filter((v) => selectedPatient.assignedVideoIds?.includes(v.id))
          .map((v) => (
            <div key={v.id} style={styles.videoCard}>
              <h2 style={{ fontSize: '24px', marginBottom: '15px' }}>
                {v.title}
              </h2>
              <a
                href={`https://www.youtube.com/watch?v=${v.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={`https://img.youtube.com/vi/${v.youtubeId}/0.jpg`}
                  style={{
                    width: '100%',
                    borderRadius: '15px',
                    cursor: 'pointer',
                  }}
                />
              </a>
              <button onClick={() => confetti()} style={styles.doneButton}>
                סיימתי!
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '20px',
    textAlign: 'center',
    backgroundColor: '#f0faff',
    minHeight: '100vh',
    fontFamily: 'sans-serif',
  },
  title: { fontSize: '32px', marginBottom: '30px', color: '#333' },
  patientGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    maxWidth: '600px',
    margin: '0 auto',
  },
  patientBtn: {
    padding: '40px 20px',
    fontSize: '28px',
    fontWeight: 'bold',
    border: 'none',
    borderRadius: '25px',
    cursor: 'pointer',
    boxShadow: '0 6px 0 rgba(0,0,0,0.1)',
    color: '#444',
  },
  videoGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    alignItems: 'center',
    marginTop: '20px',
  },
  videoCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '25px',
    width: '90%',
    maxWidth: '400px',
    boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
  },
  doneButton: {
    marginTop: '15px',
    padding: '15px',
    fontSize: '20px',
    backgroundColor: '#ffb347',
    border: 'none',
    borderRadius: '30px',
    width: '100%',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  backBtn: {
    padding: '10px 20px',
    fontSize: '16px',
    borderRadius: '10px',
    border: 'none',
    backgroundColor: '#eee',
    cursor: 'pointer',
    marginBottom: '20px',
  },
  adminLink: {
    marginTop: '40px',
    background: 'none',
    border: 'none',
    color: '#aaa',
    textDecoration: 'underline',
  },
  adminSection: {
    margin: '20px',
    padding: '20px',
    background: 'white',
    borderRadius: '15px',
  },
  adminPatientCard: {
    border: '1px solid #ddd',
    padding: '15px',
    marginBottom: '15px',
    borderRadius: '10px',
    textAlign: 'right',
  },
};
