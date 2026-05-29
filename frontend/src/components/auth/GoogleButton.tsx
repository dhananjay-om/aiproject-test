import { GoogleLogin } from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useGoogleLogin } from '@/api/auth';
import { errorMessage } from '@/api/client';
import { isGoogleConfigured } from '@/env';

/**
 * "Sign in with Google" button. Renders nothing unless VITE_GOOGLE_CLIENT_ID is
 * set. On success it exchanges the Google ID token for our session cookies via
 * POST /auth/google, then navigates to the dashboard.
 */
export function GoogleButton() {
  const googleLogin = useGoogleLogin();
  const navigate = useNavigate();

  if (!isGoogleConfigured) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
        <span className="text-xs uppercase tracking-wide text-gray-400">or</span>
        <span className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
      </div>
      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={async (response) => {
            if (!response.credential) {
              toast.error('No credential returned from Google');
              return;
            }
            try {
              await googleLogin.mutateAsync(response.credential);
              navigate('/', { replace: true });
            } catch (err) {
              toast.error(errorMessage(err, 'Google sign-in failed'));
            }
          }}
          onError={() => toast.error('Google sign-in was cancelled or failed')}
          useOneTap={false}
          width="320"
        />
      </div>
    </div>
  );
}
