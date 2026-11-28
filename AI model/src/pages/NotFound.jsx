import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getHomePath } from '../utils/helpers';

export default function NotFound() {
  const { currentUser } = useAuth();
  const target = currentUser ? getHomePath(currentUser.role) : '/login';

  return (
    <div className="not-found">
      <div className="empty-icon">
        <Compass size={32} />
      </div>
      <h1>Page not found</h1>
      <p>The page you are looking for doesn’t exist or has been moved.</p>
      <Link to={target} className="btn btn-primary">
        {currentUser ? 'Back to Dashboard' : 'Go to Login'}
      </Link>
    </div>
  );
}
