import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './router';
import { AuthProvider } from './hooks/AuthContext';
import { IntegrationProvider } from './hooks/IntegrationContext';

function App() {
  return (
    <BrowserRouter basename={__BASE_PATH__}>
      <AuthProvider>
        <IntegrationProvider>
          <AppRoutes />
        </IntegrationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
