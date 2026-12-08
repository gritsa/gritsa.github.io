import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Text,
  useToast,
  Heading,
  Link,
  Image,
  Flex,
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import logo from '../assets/Gritsa-Logo-V2-Subtle.svg';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, currentUser, userData } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const loginAttemptTime = useRef<number | null>(null);
  const recoveryAttempted = useRef(false);

  useEffect(() => {
    if (currentUser && userData) {
      if (!userData.profileCompleted) {
        navigate('/profile/complete');
      } else {
        navigate('/');
      }
    }
  }, [currentUser, userData, navigate]);

  // Auto-recovery mechanism: if login is stuck for more than 10 seconds, force reload
  // Increased from 6 to 10 seconds to prevent false positives on slow networks
  useEffect(() => {
    if (loading && !recoveryAttempted.current) {
      const timer = setTimeout(() => {
        console.warn('[Login] Login stuck for 10 seconds - forcing page reload to clear corrupted session');

        // Mark recovery attempted
        recoveryAttempted.current = true;

        // Only clear auth storage, not all storage
        localStorage.removeItem('gritsa-portal-auth');

        // Show brief toast
        toast({
          title: 'Recovering from timeout',
          description: 'Reloading page...',
          status: 'warning',
          duration: 1500,
          isClosable: false,
        });

        // Force immediate page reload to clear in-memory state
        setTimeout(() => {
          window.location.href = '/login';
        }, 1000);
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [loading, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    loginAttemptTime.current = Date.now();
    recoveryAttempted.current = false;

    try {
      await signIn(email, password);
      toast({
        title: 'Welcome back!',
        status: 'success',
        duration: 3000,
      });
    } catch (error: any) {
      // If login fails due to session issues, clear storage and suggest retry
      if (error.message?.includes('session') || error.message?.includes('token')) {
        console.error('[Login] Session-related error detected, clearing storage');
        localStorage.clear();
        sessionStorage.clear();

        toast({
          title: 'Session error detected',
          description: 'Storage cleared. Please try logging in again.',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } else {
        toast({
          title: 'Login failed',
          description: error.message,
          status: 'error',
          duration: 5000,
        });
      }
    } finally {
      setLoading(false);
      loginAttemptTime.current = null;
    }
  };

  return (
    <Box
      minH="100vh"
      bg="#0a0a0a"
      display="flex"
      alignItems="center"
      justifyContent="center"
      position="relative"
      overflow="hidden"
    >
      {/* Gradient Background */}
      <Box
        position="absolute"
        top="-50%"
        right="-20%"
        w="800px"
        h="800px"
        bgGradient="radial(circle, brand.500, transparent)"
        opacity="0.15"
        filter="blur(100px)"
      />
      <Box
        position="absolute"
        bottom="-40%"
        left="-20%"
        w="600px"
        h="600px"
        bgGradient="radial(circle, accent.500, transparent)"
        opacity="0.15"
        filter="blur(100px)"
      />

      <Flex
        direction={{ base: 'column', lg: 'row' }}
        align={{ base: 'center', lg: 'center' }}
        justify="center"
        gap={{ base: 10, lg: 16 }}
        position="relative"
        zIndex="1"
        w="full"
        maxW="1240px"
        px={{ base: 4, lg: 8 }}
        py={{ base: 12, lg: 0 }}
      >
      <Box
        w="440px"
        maxW="90vw"
        flexShrink={0}
        p={8}
        bg="rgba(255, 255, 255, 0.03)"
        backdropFilter="blur(20px)"
        borderRadius="2xl"
        border="1px solid"
        borderColor="rgba(255, 255, 255, 0.1)"
        boxShadow="0 8px 32px 0 rgba(0, 0, 0, 0.37)"
      >
        <VStack spacing={8}>
          <Image src={logo} alt="Gritsa Logo" h="85px" />

          <VStack spacing={2}>
            <Heading size="lg" color="white" fontWeight="700">
              Welcome Back
            </Heading>
            <Text color="whiteAlpha.700" fontSize="sm">
              Sign in to your Gritsa account
            </Text>
          </VStack>

          <form onSubmit={handleSubmit} style={{ width: '100%' }}>
            <VStack spacing={5}>
              <FormControl isRequired>
                <FormLabel color="whiteAlpha.900" fontSize="sm" fontWeight="600">
                  Email
                </FormLabel>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gritsa.com"
                  color="white"
                  _placeholder={{ color: 'whiteAlpha.500' }}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel color="whiteAlpha.900" fontSize="sm" fontWeight="600">
                  Password
                </FormLabel>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  color="white"
                  _placeholder={{ color: 'whiteAlpha.500' }}
                />
              </FormControl>

              <Button
                type="submit"
                variant="gradient"
                width="full"
                size="lg"
                isLoading={loading}
                mt={2}
              >
                Sign In
              </Button>

              <Link
                color="brand.400"
                fontSize="sm"
                fontWeight="500"
                onClick={() => navigate('/forgot-password')}
                _hover={{ color: 'brand.300', textDecoration: 'underline' }}
                alignSelf="flex-end"
              >
                Forgot password?
              </Link>
            </VStack>
          </form>

          <Text color="whiteAlpha.700" fontSize="sm">
            Don't have an account?{' '}
            <Link
              color="brand.400"
              fontWeight="600"
              onClick={() => navigate('/signup')}
              _hover={{ color: 'brand.300' }}
            >
              Sign up
            </Link>
          </Text>
        </VStack>
      </Box>

        {/* Demo video panel */}
        <Box
          w={{ base: 'full', lg: '620px' }}
          maxW="90vw"
          bg="rgba(255, 255, 255, 0.03)"
          backdropFilter="blur(20px)"
          borderRadius="2xl"
          border="1px solid"
          borderColor="rgba(255, 255, 255, 0.1)"
          boxShadow="0 8px 32px 0 rgba(0, 0, 0, 0.37)"
          p={{ base: 5, md: 7 }}
        >
          <VStack spacing={4} align="stretch">
            <VStack spacing={1} align="flex-start">
              <Heading size="md" color="white" fontWeight="700">
                See Gritsa in action
              </Heading>
              <Text color="whiteAlpha.700" fontSize="sm">
                A 55-second tour of the portal — dashboard, timesheets, leave and approvals.
              </Text>
            </VStack>
            <Box
              borderRadius="xl"
              overflow="hidden"
              border="1px solid"
              borderColor="rgba(255, 255, 255, 0.1)"
              boxShadow="0 4px 24px 0 rgba(0, 0, 0, 0.4)"
            >
              <video
                controls
                preload="metadata"
                playsInline
                poster="/demo/gritsa-demo-poster.jpg"
                style={{
                  display: 'block',
                  width: '100%',
                  aspectRatio: '16 / 9',
                  backgroundColor: '#000',
                }}
              >
                <source src="/demo/gritsa-demo.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </Box>
          </VStack>
        </Box>
      </Flex>
    </Box>
  );
};

export default Login;
