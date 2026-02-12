import { NavLink } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Home', icon: '/images/house.png' },
  // point upload to the client analyzer (served at http://localhost)
  { path: 'http://localhost', label: 'Upload Report', icon: 'images/cloud.png ' },
  { path: '/insights', label: 'Health Insights', icon: 'images/cardiogram.png' },
  { path: '/diet', label: 'Diet & Lifestyle', icon: 'images/vegetables.png' },
  { path: '/vault', label: 'Reports Vault', icon: 'images/safe.png' },
  { path: '/tracking', label: 'Tracking', icon: 'images/bar-graph.png' },
];

export function Sidebar() {
  return (
    <aside className="flex w-56 flex-col border-r border-gray-200 bg-white">
      <div className="flex h-16 items-center gap-2 border-b border-gray-200 px-6">
        <span className="text-xl font-semibold text-primary-600">
          Health Insights
        </span>
      </div>
      <nav className="flex-1 space-y-0.5 p-4">
        {navItems.map((item) => {
          const isExternal = item.path.startsWith('http');
          const baseClass =
            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2';

          if (isExternal) {
            // Render a regular anchor for the client analyzer so it opens the client app
            return (
              <a
                key={item.path}
                href={item.path}
                className={
                  `${baseClass} text-gray-600 hover:bg-gray-100 hover:text-gray-900`
                }
              >
                <img src={item.icon} alt={item.label} className="w-5 h-5 object-contain" />
                {item.label}
              </a>
            );
          }

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `${baseClass} ${
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              <img src={item.icon} alt={item.label} className="w-5 h-5 object-contain" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
