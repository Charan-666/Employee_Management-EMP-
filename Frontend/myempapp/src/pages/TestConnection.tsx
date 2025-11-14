import React, { useState } from 'react';
import { Box, Button, Typography, Alert } from '@mui/material';

const TestConnection: React.FC = () => {
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const testConnection = async () => {
    setLoading(true);
    setResult('');

    try {
      // Test login endpoint
      const loginResponse = await fetch('https://localhost:7228/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: 'alice.admin@ems.com',
          password: 'admin123'
        }),
      });
      
      if (loginResponse.ok) {
        const data = await loginResponse.json();
        setResult(`✅ Login successful! Token: ${data.token?.substring(0, 20)}...`);
      } else {
        const errorText = await loginResponse.text();
        setResult(`❌ Login Error: ${loginResponse.status} ${loginResponse.statusText} - ${errorText}`);
      }
    } catch (error: any) {
      setResult(`❌ Network Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 4, maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom>
        Backend Connection Test
      </Typography>
      
      <Typography variant="body1" sx={{ mb: 3 }}>
        Testing login to: https://localhost:7228/api/auth/login
      </Typography>

      <Button 
        variant="contained" 
        onClick={testConnection}
        disabled={loading}
        sx={{ mb: 3 }}
      >
        {loading ? 'Testing Login...' : 'Test Login'}
      </Button>

      {result && (
        <Alert severity={result.includes('✅') ? 'success' : 'error'}>
          {result}
        </Alert>
      )}

      <Box sx={{ mt: 3 }}>
        <Typography variant="h6">Instructions:</Typography>
        <Typography variant="body2">
          1. Make sure your backend is running<br/>
          2. Go to https://localhost:7228/api/auth/users in your browser<br/>
          3. Accept the security certificate warning<br/>
          4. Come back and click "Test Connection"
        </Typography>
      </Box>
    </Box>
  );
};

export default TestConnection;