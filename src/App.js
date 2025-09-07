import { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue, set } from 'firebase/database';

// Firebase configuration - Replace with your actual config
const firebaseConfig = {
  // Add your Firebase configuration here
  apiKey: "AIzaSyBi4imuMT5imCT-8IBULdyFqj-ZZtl68Do",
  authDomain: "regal-welder-453313-d6.firebaseapp.com",
  databaseURL: "https://regal-welder-453313-d6-default-rtdb.firebaseio.com",
  projectId: "regal-welder-453313-d6",
  storageBucket: "regal-welder-453313-d6.firebasestorage.app",
  messagingSenderId: "981360128010",
  appId: "1:981360128010:web:5176a72c013f26b8dbeff3",
  measurementId: "G-T67CCEJ8LW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

function App() {
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [dispensing, setDispensing] = useState(false);
  const [showSelection, setShowSelection] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  
  // Firebase state
  const [coffeeLevel, setCoffeeLevel] = useState(0);
  const [teaLevel, setTeaLevel] = useState(0);
  const [drinkRequest, setDrinkRequest] = useState("NONE");
  const [status, setStatus] = useState("Place Cup");

  // Listen to Firebase data
  useEffect(() => {
    const vendingRef = ref(database, '3_KS5962_coffe_tea_vending');
    
    const unsubscribe = onValue(vendingRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setCoffeeLevel(data.CoffeeLevel || 0);
        setTeaLevel(data.TeaLevel || 0);
        setDrinkRequest(data.DrinkRequest || "NONE");
        setStatus(data.Status || "Place Cup");
      }
    });

    return () => unsubscribe();
  }, []);

  // Reset payment state when page reloads/refreshes
  useEffect(() => {
    const handleBeforeUnload = () => {
      setPaymentCompleted(false);
      setPaymentStatus(null);
      setShowPaymentModal(false);
      setDispensing(false);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // Steam animation for header
  useEffect(() => {
    const interval = setInterval(() => {
      const steam = document.createElement('div');
      steam.classList.add('steam');
      steam.style.left = `${Math.random() * 100}%`;
      const steamContainer = document.querySelector('.steam-container');
      if (steamContainer) {
        steamContainer.appendChild(steam);
        setTimeout(() => {
          if (steamContainer.contains(steam)) {
            steamContainer.removeChild(steam);
          }
        }, 3000);
      }
    }, 500);
    
    return () => clearInterval(interval);
  }, []);

  const handleMachineSelect = (type) => {
    setSelectedMachine(type);
    setShowSelection(true);
    setPaymentStatus(null);
    setShowPaymentModal(false);
    setDispensing(false);
    setPaymentCompleted(false);
    
    setTimeout(() => {
      const selectionScreen = document.getElementById('selection-screen');
      if (selectionScreen) {
        selectionScreen.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const sendDrinkRequest = async (drinkType) => {
    try {
      const drinkRequestRef = ref(database, '3_KS5962_coffe_tea_vending/DrinkRequest');
      await set(drinkRequestRef, drinkType);
      console.log(`Sent ${drinkType} request to Firebase`);
    } catch (error) {
      console.error('Error sending drink request:', error);
    }
  };

  const handleDispense = () => {
    // Check if selected machine has sufficient level
    const currentLevel = selectedMachine === 'coffee' ? coffeeLevel : teaLevel;
    if (currentLevel <= 0) {
      alert(`Sorry, ${selectedMachine} is out of stock!`);
      return;
    }

    setShowPaymentModal(true);
    setPaymentStatus('processing');
    setPaymentCompleted(false);
    
    // Simulate payment processing
    setTimeout(() => {
      setPaymentStatus('success');
      
      setTimeout(() => {
        setShowPaymentModal(false);
        setDispensing(true);
        
        // Send drink request to Firebase when payment is completed
        const drinkType = selectedMachine === 'coffee' ? 'COFFEE' : 'TEA';
        sendDrinkRequest(drinkType);
        
        // Finish dispensing after animation
        setTimeout(() => {
          setDispensing(false);
          setPaymentCompleted(true);
        }, 3000);
      }, 1000);
    }, 5000);
  };

  const getLevelColor = (level) => {
    if (level > 50) return '#4ade80'; // green
    if (level > 20) return '#fbbf24'; // yellow
    return '#ef4444'; // red
  };

  const getLevelStatus = (level) => {
    if (level > 50) return 'Full';
    if (level > 20) return 'Low';
    if (level > 0) return 'Very Low';
    return 'Empty';
  };

  return (
    <div style={{ 
      fontFamily: 'Arial, sans-serif', 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white'
    }}>
      {/* Header */}
      <header style={{ 
        textAlign: 'center', 
        padding: '2rem 1rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="steam-container" style={{ 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          right: 0, 
          height: '100%',
          pointerEvents: 'none'
        }}></div>
        <h1 style={{ 
          fontSize: '2.5rem', 
          marginBottom: '0.5rem',
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
        }}>
          Coffee & Tea Vending Machine
        </h1>
        <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>
          Select your vending machine
        </p>
        
        {/* Firebase Status Display */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '2rem',
          marginTop: '1rem',
          flexWrap: 'wrap'
        }}>
          <div style={{
            background: 'rgba(255,255,255,0.1)',
            padding: '1rem',
            borderRadius: '10px',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>Coffee Level</h3>
            <div style={{
              width: '120px',
              height: '20px',
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '10px',
              overflow: 'hidden',
              margin: '0.5rem 0'
            }}>
              <div style={{
                width: `${coffeeLevel}%`,
                height: '100%',
                background: getLevelColor(coffeeLevel),
                transition: 'width 0.3s ease'
              }}></div>
            </div>
            <p style={{ 
              margin: 0, 
              fontSize: '0.9rem',
              color: getLevelColor(coffeeLevel)
            }}>
              {coffeeLevel}% - {getLevelStatus(coffeeLevel)}
            </p>
          </div>
          
          <div style={{
            background: 'rgba(255,255,255,0.1)',
            padding: '1rem',
            borderRadius: '10px',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>Tea Level</h3>
            <div style={{
              width: '120px',
              height: '20px',
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '10px',
              overflow: 'hidden',
              margin: '0.5rem 0'
            }}>
              <div style={{
                width: `${teaLevel}%`,
                height: '100%',
                background: getLevelColor(teaLevel),
                transition: 'width 0.3s ease'
              }}></div>
            </div>
            <p style={{ 
              margin: 0, 
              fontSize: '0.9rem',
              color: getLevelColor(teaLevel)
            }}>
              {teaLevel}% - {getLevelStatus(teaLevel)}
            </p>
          </div>
          
          <div style={{
            background: 'rgba(255,255,255,0.1)',
            padding: '1rem',
            borderRadius: '10px',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>System Status</h3>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              Request: <span style={{ color: '#fbbf24' }}>{drinkRequest}</span>
            </p>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              Status: <span style={{ color: '#4ade80' }}>{status}</span>
            </p>
          </div>
        </div>
      </header>

      <div style={{ padding: '0 1rem 2rem' }}>
        {/* Main Selection Cards */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          gap: '2rem',
          flexWrap: 'wrap',
          marginBottom: '2rem'
        }}>
          <div 
            onClick={() => handleMachineSelect('coffee')}
            style={{
              background: 'linear-gradient(135deg, #8B4513 0%, #D2691E 100%)',
              padding: '2rem',
              borderRadius: '15px',
              cursor: 'pointer',
              transition: 'transform 0.3s ease',
              width: '280px',
              textAlign: 'center',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.1)',
              position: 'relative',
              opacity: coffeeLevel <= 0 ? 0.5 : 1
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-5px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>☕</div>
            <h2 style={{ margin: '0 0 1rem 0' }}>Coffee Machine</h2>
            <p style={{ margin: '0 0 1.5rem 0', opacity: 0.9 }}>
              Espresso, Cappuccino, Latte & more
            </p>
            <button style={{
              background: coffeeLevel <= 0 ? '#666' : '#4ade80',
              color: 'white',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              cursor: coffeeLevel <= 0 ? 'not-allowed' : 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold'
            }}>
              {coffeeLevel <= 0 ? 'Out of Stock' : 'Select'}
            </button>
            {coffeeLevel <= 0 && (
              <div style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                background: '#ef4444',
                color: 'white',
                padding: '0.25rem 0.5rem',
                borderRadius: '5px',
                fontSize: '0.8rem'
              }}>
                EMPTY
              </div>
            )}
          </div>

          <div 
            onClick={() => handleMachineSelect('tea')}
            style={{
              background: 'linear-gradient(135deg, #228B22 0%, #32CD32 100%)',
              padding: '2rem',
              borderRadius: '15px',
              cursor: 'pointer',
              transition: 'transform 0.3s ease',
              width: '280px',
              textAlign: 'center',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.1)',
              position: 'relative',
              opacity: teaLevel <= 0 ? 0.5 : 1
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-5px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🍵</div>
            <h2 style={{ margin: '0 0 1rem 0' }}>Tea Machine</h2>
            <p style={{ margin: '0 0 1.5rem 0', opacity: 0.9 }}>
              Green, Black, Herbal & more
            </p>
            <button style={{
              background: teaLevel <= 0 ? '#666' : '#4ade80',
              color: 'white',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              cursor: teaLevel <= 0 ? 'not-allowed' : 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold'
            }}>
              {teaLevel <= 0 ? 'Out of Stock' : 'Select'}
            </button>
            {teaLevel <= 0 && (
              <div style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                background: '#ef4444',
                color: 'white',
                padding: '0.25rem 0.5rem',
                borderRadius: '5px',
                fontSize: '0.8rem'
              }}>
                EMPTY
              </div>
            )}
          </div>
        </div>

        {/* Selection Screen */}
        {showSelection && (
          <div id="selection-screen" style={{ 
            textAlign: 'center',
            background: 'rgba(255,255,255,0.1)',
            padding: '2rem',
            borderRadius: '15px',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.2)',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            <h2 style={{ marginBottom: '2rem' }}>
              {selectedMachine === 'coffee' ? 'Coffee' : 'Tea'} Vending Machine
            </h2>
            
            <div style={{
              background: 'rgba(0,0,0,0.3)',
              padding: '2rem',
              borderRadius: '10px',
              marginBottom: '2rem',
              minHeight: '200px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {showPaymentModal ? (
                <div style={{ textAlign: 'center' }}>
                  {paymentStatus === 'processing' ? (
                    <div>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        border: '4px solid rgba(255,255,255,0.3)',
                        borderTop: '4px solid #4ade80',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        margin: '0 auto 1rem'
                      }}></div>
                      <p style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                        Initiating payment...
                      </p>
                      <p style={{ opacity: 0.7 }}>
                        Please wait, this will take a few seconds
                      </p>
                    </div>
                  ) : (
                    <div>
                      <div style={{
                        width: '60px',
                        height: '60px',
                        background: '#4ade80',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 1rem',
                        fontSize: '2rem'
                      }}>
                        ✓
                      </div>
                      <p style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: '#4ade80' }}>
                        Payment Successful!
                      </p>
                      <p style={{ opacity: 0.7 }}>
                        Preparing your {selectedMachine}...
                      </p>
                    </div>
                  )}
                </div>
              ) : dispensing ? (
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    fontSize: '4rem',
                    marginBottom: '1rem',
                    animation: 'bounce 1s infinite'
                  }}>
                    {selectedMachine === 'coffee' ? '☕' : '🍵'}
                  </div>
                  <p style={{ fontSize: '1.2rem' }}>
                    Dispensing your {selectedMachine}...
                  </p>
                </div>
              ) : paymentCompleted ? (
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    width: '80px',
                    height: '80px',
                    background: '#4ade80',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1rem',
                    fontSize: '2.5rem'
                  }}>
                    ✓
                  </div>
                  <div style={{ fontSize: '3rem', margin: '1rem 0' }}>
                    {selectedMachine === 'coffee' ? '☕' : '🍵'}
                  </div>
                  <p style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                    Payment Completed
                  </p>
                  <p style={{ opacity: 0.7, marginBottom: '1.5rem' }}>
                    Your {selectedMachine} is ready!
                  </p>
                  <button 
                    onClick={() => setPaymentCompleted(false)}
                    style={{
                      background: '#4ade80',
                      color: 'white',
                      border: 'none',
                      padding: '0.75rem 1.5rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      fontWeight: 'bold'
                    }}
                  >
                    Order Again
                  </button>
                </div>
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '1.2rem', marginBottom: '1.5rem' }}>
                    Press the button to dispense your {selectedMachine}
                  </p>
                  <button 
                    onClick={handleDispense}
                    disabled={dispensing}
                    style={{
                      background: selectedMachine === 'coffee' ? '#8B4513' : '#228B22',
                      color: 'white',
                      border: 'none',
                      padding: '1rem 2rem',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontSize: '1.1rem',
                      fontWeight: 'bold',
                      marginBottom: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      margin: '0 auto 1rem'
                    }}
                  >
                    <span>💳</span>
                    Pay and Dispense {selectedMachine === 'coffee' ? 'Coffee' : 'Tea'}
                  </button>
                  <div style={{
                    background: '#fbbf24',
                    color: 'black',
                    padding: '0.5rem 1rem',
                    borderRadius: '5px',
                    display: 'inline-block',
                    fontWeight: 'bold'
                  }}>
                    ₹2.50
                  </div>
                </div>
              )}
            </div>
            
            <button 
              onClick={() => {
                setSelectedMachine(null);
                setShowSelection(false);
              }}
              style={{
                background: 'rgba(255,255,255,0.2)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.3)',
                padding: '0.75rem 1.5rem',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '1rem'
              }}
            >
              Back to Selection
            </button>
          </div>
        )}
      </div>
      
      <footer style={{ 
        textAlign: 'center', 
        padding: '1rem',
        opacity: 0.7,
        borderTop: '1px solid rgba(255,255,255,0.1)'
      }}>
        <p>&copy; 2025 Coffee & Tea Vending Machine</p>
      </footer>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
        
        .steam {
          position: absolute;
          bottom: 0;
          width: 2px;
          height: 20px;
          background: rgba(255,255,255,0.3);
          animation: steam-rise 3s ease-out forwards;
        }
        
        @keyframes steam-rise {
          0% {
            height: 0;
            opacity: 0.8;
          }
          50% {
            height: 30px;
            opacity: 0.6;
          }
          100% {
            height: 60px;
            opacity: 0;
            transform: translateY(-60px);
          }
        }
      `}</style>
    </div>
  );
}

export default App;

