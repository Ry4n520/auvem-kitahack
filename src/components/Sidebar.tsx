// import { NavLink } from 'react-router-dom';
// import { useState } from 'react';

// const navItems = [
//   { path: '/', label: 'Home', icon: '/images/house.png' },
//   // point upload to the client analyzer (served at http://localhost)
//   { path: 'http://localhost', label: 'Upload Report', icon: 'images/cloud.png ' },
//   { path: '/insights', label: 'Health Insights', icon: 'images/cardiogram.png' },
//   { path: '/diet', label: 'Diet & Lifestyle', icon: 'images/vegetables.png' },
//   { path: '/vault', label: 'Reports Vault', icon: 'images/safe.png' },
//   { path: '/tracking', label: 'Tracking', icon: 'images/bar-graph.png' },
// ];

// export function Sidebar() {
//   const [isCollapsed, setIsCollapsed] = useState(false);

//   return (
//     <aside
//       className={`flex flex-col border-r border-gray-200 bg-white transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-56'
//         } md:sticky md:top-0 md:h-screen md:self-start`}
//       style={{ zIndex: 20 }}
//     >
//       <div className={`flex h-40 items-center gap-2 border-b border-gray-200 px-4 ${isCollapsed ? 'justify-center' : ''}`}>
//         {!isCollapsed && (

//         <img src="./images/logo.png" alt="VitaSense Logo" className='w-35 h-35'/>

//         )}
//         <button
//           onClick={() => setIsCollapsed(!isCollapsed)}
//           className={`p-1 rounded-md hover:bg-gray-100 ${isCollapsed ? '' : 'ml-auto'}`}
//           title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
//         >
//           <img
//             src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48bGluZSB4MT0iMyIgeTE9IjEyIiB4Mj0iMjEiIHkyPSIxMiI+PC9saW5lPjxsaW5lIHgxPSIzIiB5MT0iNiIgeDI9IjIxIiB5Mj0iNiI+PC9saW5lPjxsaW5lIHgxPSIzIiB5MT0iMTgiIHgyPSIyMSIgeTI9IjE4Ij48L2xpbmU+PC9zdmc+"
//             alt="Toggle Sidebar"
//             className="w-6 h-6 object-contain opacity-60"
//           />
//         </button>
//       </div>
//       <nav className="flex-1 space-y-0.5 p-4 overflow-auto">
//         {navItems.map((item) => {
//           const isExternal = item.path.startsWith('http');
//           const baseClass =
//             'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2';

//           const content = (
//             <>
//               <img src={item.icon} alt={item.label} className="w-5 h-5 object-contain shrink-0" />
//               {!isCollapsed && <span className="truncate">{item.label}</span>}
//             </>
//           );

//           if (isExternal) {
//             // Render a regular anchor for the client analyzer so it opens the client app
//             return (
//               <a
//                 key={item.path}
//                 href={item.path}
//                 className={
//                   `${baseClass} ${isCollapsed ? 'justify-center px-0' : ''
//                   } text-gray-600 hover:bg-gray-100 hover:text-gray-900`
//                 }
//                 title={isCollapsed ? item.label : undefined}
//               >
//                 {content}
//               </a>
//             );
//           }

//           return (
//             <NavLink
//               key={item.path}
//               to={item.path}
//               className={({ isActive }) =>
//                 `${baseClass} ${isActive
//                   ? 'bg-primary-50 text-primary-700'
//                   : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
//                 } ${isCollapsed ? 'justify-center px-0' : ''}`
//               }
//               title={isCollapsed ? item.label : undefined}
//             >
//               {content}
//             </NavLink>
//           );
//         })}
//       </nav>
//     </aside>
//   );
// }

import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import { useAccount } from 'wagmi';
const navItems = [
  { path: '/', label: 'Home', icon: '/images/house.png', requiresAuth: false },
  // point upload to the client analyzer (served at http://localhost)
  { path: 'http://localhost:5177', label: 'Upload Report', icon: 'images/cloud.png ', requiresAuth: true },
  { path: '/insights', label: 'Health Insights', icon: 'images/cardiogram.png', requiresAuth: true },
  { path: '/diet', label: 'Diet & Lifestyle', icon: 'images/vegetables.png', requiresAuth: true },
  { path: '/vault', label: 'Reports Vault', icon: 'images/safe.png', requiresAuth: true },
  { path: '/tracking', label: 'Tracking', icon: 'images/bar-graph.png', requiresAuth: true },
];

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { isConnected } = useAccount(); // <-- 3. Get wallet connection status

  return (
    <aside
      className={`flex flex-col border-r border-gray-200 bg-white transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-56'
        } md:sticky md:top-0 md:h-screen md:self-start`}
      style={{ zIndex: 20 }}
    >
      <div className={`flex h-40 items-center gap-2 border-b border-gray-200 px-4 ${isCollapsed ? 'justify-center' : ''}`}>
        {!isCollapsed && (
          <img src="./images/logo.png" alt="VitaSense Logo" className='w-35 h-35' />
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`p-1 rounded-md hover:bg-gray-100 ${isCollapsed ? '' : 'ml-auto'}`}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <img
            src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJjdXJyZW50Q29sb3IiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48bGluZSB4MT0iMyIgeTE9IjEyIiB4Mj0iMjEiIHkyPSIxMiI+PC9saW5lPjxsaW5lIHgxPSIzIiB5MT0iNiIgeDI9IjIxIiB5Mj0iNiI+PC9saW5lPjxsaW5lIHgxPSIzIiB5MT0iMTgiIHgyPSIyMSIgeTI9IjE4Ij48L2xpbmU+PC9zdmc+"
            alt="Toggle Sidebar"
            className="w-6 h-6 object-contain opacity-60"
          />
        </button>
      </div>
      <nav className="flex-1 space-y-0.5 p-4 overflow-auto">
        {navItems.map((item) => {
          const isExternal = item.path.startsWith('http');
          const isDisabled = item.requiresAuth && !isConnected; // <-- 4. Check if we need to lock it

          const baseClass =
            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2';

          const content = (
            <>
              {/* 5. Add visual lock indicators */}
              <div className="relative flex-shrink-0">
                <img
                  src={item.icon}
                  alt={item.label}
                  className={`w-5 h-5 object-contain ${isDisabled ? 'opacity-40 grayscale' : ''}`}
                />
                {isDisabled && (
                  <span className="absolute -top-1 -right-2 text-[10px]">🔒</span>
                )}
              </div>
              {!isCollapsed && (
                <span className={`truncate ${isDisabled ? 'text-gray-400' : ''}`}>
                  {item.label}
                </span>
              )}
            </>
          );

          // 6. Return a non-clickable div if it's locked
          if (isDisabled) {
            return (
              <div
                key={item.path}
                className={`${baseClass} cursor-not-allowed opacity-70 ${isCollapsed ? 'justify-center px-0' : ''}`}
                title="Connect wallet to access"
              >
                {content}
              </div>
            );
          }

          if (isExternal) {
            // Render a regular anchor for the client analyzer so it opens the client app
            return (
              <a
                key={item.path}
                href={item.path}
                className={
                  `${baseClass} ${isCollapsed ? 'justify-center px-0' : ''
                  } text-gray-600 hover:bg-gray-100 hover:text-gray-900`
                }
                title={isCollapsed ? item.label : undefined}
              >
                {content}
              </a>
            );
          }

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `${baseClass} ${isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                } ${isCollapsed ? 'justify-center px-0' : ''}`
              }
              title={isCollapsed ? item.label : undefined}
            >
              {content}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}