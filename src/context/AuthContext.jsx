// import React, { createContext, useState, useContext, useEffect } from 'react';
// import { pagesAPI, authAPI } from '../utils/api';

// const AuthContext = createContext();

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within an AuthProvider');
//   }
//   return context;
// };

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [loginError, setLoginError] = useState(null);
//   const [isFirstUser, setIsFirstUser] = useState(false);
//   const [requiresPasswordChange, setRequiresPasswordChange] = useState(false);

//   useEffect(() => {
//     let isMounted = true;
    
//     const initializeAuth = async () => {
//       try {
//         // First, check system status (this rarely fails)
//         const systemResponse = await authAPI.getSystemStatus().catch(err => {
//           console.error('System status check failed:', err.message);
//           return { data: { has_users: true } }; // Safe default
//         });

//         if (!isMounted) return;
//         setIsFirstUser(!systemResponse.data.has_users);

//         // Only check auth if we're not on login-related pages
//         const currentPath = window.location.pathname;
//         const publicPaths = ['/', '/register', '/forgotpassword', '/reset-password'];
//         const isPublicPath = publicPaths.some(path => currentPath.startsWith(path));

//         if (!isPublicPath) {
//           try {
//             const authResponse = await pagesAPI.home();
//             if (isMounted && authResponse.data?.user) {
//               setUser(authResponse.data.user);
//             } else if (isMounted) {
//               setUser(null);
//             }
//           } catch (authError) {
//             console.log('Auth check failed - user not authenticated');
//             if (isMounted) {
//               setUser(null);
//             }
//           }
//         } else {
//           // On public pages, don't check auth to avoid unnecessary requests
//           if (isMounted) {
//             setUser(null);
//           }
//         }

//       } catch (error) {
//         console.error('Error initializing auth:', error);
//         if (isMounted) {
//           setUser(null);
//           setIsFirstUser(false);
//         }
//       } finally {
//         if (isMounted) {
//           setLoading(false);
//         }
//       }
//     };

//     initializeAuth();

//     // Cleanup function
//     return () => {
//       isMounted = false;
//     };
//   }, []); // Empty dependency array - only run once

//   const checkAuthStatus = async () => {
//     try {
//       const response = await pagesAPI.home();
//       if (response.data?.user) {
//         setUser(response.data.user);
//       } else {
//         setUser(null);
//       }
//     } catch (error) {
//       console.log('Auth status check failed');
//       setUser(null);
//     }
//   };

//   const login = (userData, passwordChangeRequired = false) => {
//     setUser(userData);
//     setLoginError(null);
//     setRequiresPasswordChange(passwordChangeRequired);
//     setLoading(false); // Ensure loading is false after login
//   };

//   const logout = () => {
//     setUser(null);
//     setLoginError(null);
//     setRequiresPasswordChange(false);
//   };

//   const setError = (error) => {
//     setLoginError(error);
//   };

//   const clearError = () => {
//     setLoginError(null);
//   };

//   const updatePasswordChangeStatus = (status) => {
//     setRequiresPasswordChange(status);
//   };

//   // Helper functions for role checking
//   const isAdmin = () => user?.role === 'admin';
//   const isHR = () => user?.role === 'hr';
//   const isEmployee = () => user?.role === 'employee';
//   const canManageEmployees = () => isAdmin() || isHR();

//   const value = {
//     user,
//     login,
//     logout,
//     loading,
//     checkAuthStatus,
//     loginError,
//     setError,
//     clearError,
//     isFirstUser,
//     requiresPasswordChange,
//     updatePasswordChangeStatus,
//     // Role checking helpers
//     isAdmin,
//     isHR,
//     isEmployee,
//     canManageEmployees
//   };

//   return (
//     <AuthContext.Provider value={value}>
//       {children}
//     </AuthContext.Provider>
//   );
// };





import React, { createContext, useState, useContext, useEffect } from 'react';
import { pagesAPI, authAPI } from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loginError, setLoginError] = useState(null);
  const [isFirstUser, setIsFirstUser] = useState(false);
  const [requiresPasswordChange, setRequiresPasswordChange] = useState(false);

  useEffect(() => {
    let isMounted = true;
    
    const initializeAuth = async () => {
      try {
        // First, check system status (this rarely fails)
        const systemResponse = await authAPI.getSystemStatus().catch(err => {
          console.error('System status check failed:', err.message);
          return { data: { has_users: true } }; // Safe default
        });

        if (!isMounted) return;
        setIsFirstUser(!systemResponse.data.has_users);

        // Only check auth if we're not on login-related pages
        const currentPath = window.location.pathname;
        const publicPaths = ['/', '/register', '/forgotpassword', '/reset-password'];
        const isPublicPath = publicPaths.some(path => currentPath.startsWith(path));

        if (!isPublicPath) {
          try {
            const authResponse = await pagesAPI.home();
            if (isMounted && authResponse.data?.user) {
              setUser(authResponse.data.user);
            } else if (isMounted) {
              setUser(null);
            }
          } catch (authError) {
            console.log('Auth check failed - user not authenticated');
            if (isMounted) {
              setUser(null);
            }
          }
        } else {
          // On public pages, don't check auth to avoid unnecessary requests
          if (isMounted) {
            setUser(null);
          }
        }

      } catch (error) {
        console.error('Error initializing auth:', error);
        if (isMounted) {
          setUser(null);
          setIsFirstUser(false);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    // Cleanup function
    return () => {
      isMounted = false;
    };
  }, []); // Empty dependency array - only run once

  const checkAuthStatus = async () => {
    try {
      const response = await pagesAPI.home();
      if (response.data?.user) {
        setUser(response.data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.log('Auth status check failed');
      setUser(null);
    }
  };

  const login = (userData, passwordChangeRequired = false) => {
    setUser(userData);
    setLoginError(null);
    setRequiresPasswordChange(passwordChangeRequired);
    setLoading(false); // Ensure loading is false after login
  };

  const logout = () => {
    setUser(null);
    setLoginError(null);
    setRequiresPasswordChange(false);
  };

  const setError = (error) => {
    setLoginError(error);
  };

  const clearError = () => {
    setLoginError(null);
  };

  const updatePasswordChangeStatus = (status) => {
    setRequiresPasswordChange(status);
  };

  // Helper functions for role checking
  const isAdmin = () => user?.role === 'admin';
  const isHR = () => user?.role === 'hr';
  const isEmployee = () => ['employee', 'reporting_manager'].includes(user?.role);
  const isReportingManager = () => user?.role === 'reporting_manager';
  const canManageEmployees = () => isAdmin() || isHR();

  const value = {
    user,
    login,
    logout,
    loading,
    checkAuthStatus,
    loginError,
    setError,
    clearError,
    isFirstUser,
    requiresPasswordChange,
    updatePasswordChangeStatus,
    // Role checking helpers
    isAdmin,
    isHR,
    isEmployee,
    isReportingManager,
    canManageEmployees
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};