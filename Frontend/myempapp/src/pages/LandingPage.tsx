import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Button,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  AppBar,
  Toolbar,
  Chip,
  Avatar,
  Rating,
  Dialog,
  DialogContent,
  IconButton,
} from '@mui/material';
import {
  People,
  Schedule,
  Payment,
  TrendingUp,
  Security,
  Speed,
  CheckCircle,
  Close,
  PlayArrow,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../hooks';
import { logout } from '../store/slices/authSlice';
import img1 from '../assets/im1.png';
import img2 from '../assets/im2.png';
import img3 from '../assets/im3.png';
import demoVideo from '../assets/EMP.mp4';
import DemoRequestForm from '../components/DemoRequestForm';

// Import client logos
import c1 from '../assets/Clients/c1.png';
import c2 from '../assets/Clients/c2.png';
import c4 from '../assets/Clients/c4.png';
import c5 from '../assets/Clients/c5.jpeg';
import c6 from '../assets/Clients/c6.png';
import c7 from '../assets/Clients/c7.jpeg';
import c8 from '../assets/Clients/c8.png';

// Import partner logos
import p1 from '../assets/Partners/P1.jpeg';
import p2 from '../assets/Partners/P2.png';
import p3 from '../assets/Partners/P3.png';
import p4 from '../assets/Partners/P4.png';
import p5 from '../assets/Partners/P5.png';
import p6 from '../assets/Partners/P6.png';
import p7 from '../assets/Partners/P7.png';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [videoOpen, setVideoOpen] = useState(false);
  const [demoFormOpen, setDemoFormOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const images = [img1, img2, img3];
  
  const clientLogos = [c1, c2, c4, c5, c6, c7, c8];
  const partnerLogos = [p1, p2, p3, p4, p5, p6, p7];

  // Counter animation states
  const [counters, setCounters] = useState({ customers: 0, rating: 0, countries: 0 });
  const [hasAnimated, setHasAnimated] = useState(false);
  const counterRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Counter animation effect
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          
          // Animate customers counter
          let customerCount = 0;
          const customerInterval = setInterval(() => {
            customerCount += 50;
            if (customerCount >= 2500) {
              customerCount = 2500;
              clearInterval(customerInterval);
            }
            setCounters(prev => ({ ...prev, customers: customerCount }));
          }, 20);

          // Animate rating counter
          let ratingCount = 0;
          const ratingInterval = setInterval(() => {
            ratingCount += 0.1;
            if (ratingCount >= 4.9) {
              ratingCount = 4.9;
              clearInterval(ratingInterval);
            }
            setCounters(prev => ({ ...prev, rating: Math.round(ratingCount * 10) / 10 }));
          }, 30);

          // Animate countries counter
          let countryCount = 0;
          const countryInterval = setInterval(() => {
            countryCount += 1;
            if (countryCount >= 50) {
              countryCount = 50;
              clearInterval(countryInterval);
            }
            setCounters(prev => ({ ...prev, countries: countryCount }));
          }, 40);
        }
      },
      { threshold: 0.5 }
    );

    if (counterRef.current) {
      observer.observe(counterRef.current);
    }

    return () => observer.disconnect();
  }, [hasAnimated]);

  const features = [
    {
      icon: <People sx={{ fontSize: 40, color: '#FFDE21' }} />,
      title: 'Employee Management',
      description: 'Complete employee lifecycle management from onboarding to offboarding'
    },
    {
      icon: <Schedule sx={{ fontSize: 40, color: '#FFDE21' }} />,
      title: 'Time & Attendance',
      description: 'Real-time attendance tracking with automated overtime calculations'
    },
    {
      icon: <Payment sx={{ fontSize: 40, color: '#FFDE21' }} />,
      title: 'Payroll Automation',
      description: 'Streamlined payroll processing with tax calculations and compliance'
    },
    {
      icon: <TrendingUp sx={{ fontSize: 40, color: '#FFDE21' }} />,
      title: 'Performance Reviews',
      description: 'Data-driven performance evaluations and goal tracking'
    },
    {
      icon: <Security sx={{ fontSize: 40, color: '#FFDE21' }} />,
      title: 'Secure & Compliant',
      description: 'Enterprise-grade security with role-based access control'
    },
    {
      icon: <Speed sx={{ fontSize: 40, color: '#FFDE21' }} />,
      title: 'Real-time Analytics',
      description: 'Comprehensive dashboards and reporting for informed decisions'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'HR Director',
      company: 'TechCorp',
      rating: 5,
      text: 'This system transformed our HR operations. Payroll processing time reduced by 80%.'
    },
    {
      name: 'Michael Chen',
      role: 'CEO',
      company: 'StartupXYZ',
      rating: 5,
      text: 'Incredible platform! Our team productivity increased significantly with automated workflows.'
    }
  ];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#FFFACD' }}>
      {/* Navigation */}
      <AppBar position="sticky" sx={{ bgcolor: '#FFDE21', boxShadow: '0 2px 8px rgba(0,0,0,0.15)', zIndex: 1100 }}>
        <Toolbar sx={{ px: { xs: 1, sm: 2 } }}>
          <Typography 
            variant="h4" 
            sx={{ 
              flexGrow: 1, 
              color: '#333', 
              fontWeight: 900, 
              fontSize: { xs: '1.2rem', sm: '1.5rem', md: '2rem' }
            }}
          >
            Onboard360
          </Typography>
          
          {/* Desktop Navigation */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1 }}>
            <Button 
              color="inherit" 
              sx={{ color: '#333', fontSize: '0.9rem' }}
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Solutions
            </Button>
            <Button 
              color="inherit" 
              sx={{ color: '#333', fontSize: '0.9rem' }}
              onClick={() => document.getElementById('testimonials')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Success Stories
            </Button>
            <Button 
              color="inherit" 
              sx={{ color: '#333', fontSize: '0.9rem' }}
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Get Started
            </Button>
            <Button 
              variant="contained" 
              sx={{ 
                ml: 2, 
                bgcolor: '#B8860B', 
                color: 'white', 
                '&:hover': { bgcolor: '#DAA520' }, 
                fontWeight: 600,
                px: 3
              }}
              onClick={() => {
                dispatch(logout());
                navigate('/login');
              }}
            >
              Login
            </Button>
          </Box>
          
          {/* Mobile Login Button */}
          <Button 
            variant="contained" 
            size="small"
            sx={{ 
              display: { xs: 'block', md: 'none' },
              bgcolor: '#B8860B', 
              color: 'white', 
              '&:hover': { bgcolor: '#DAA520' }, 
              fontWeight: 600,
              fontSize: '0.8rem',
              px: 2
            }}
            onClick={() => {
              dispatch(logout());
              navigate('/login');
            }}
          >
            Login
          </Button>
        </Toolbar>
      </AppBar>

      {/* Hero Section - Z-Pattern Top */}
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 }, px: { xs: 2, sm: 3 } }}>
        <Grid container spacing={{ xs: 4, md: 6 }} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography 
              variant="h2" 
              sx={{ 
                fontWeight: 'bold', 
                mb: 2, 
                background: 'linear-gradient(45deg, #B8860B, #DAA520)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontSize: { xs: '1.8rem', sm: '2.5rem', md: '3.5rem' },
                textAlign: { xs: 'center', md: 'left' }
              }}
            >
              Transform Your HR Operations with Precision
            </Typography>
            <Typography 
              variant="h5" 
              sx={{ 
                mb: 4, 
                color: '#333', 
                lineHeight: 1.6, 
                fontWeight: 400,
                fontSize: { xs: '1.1rem', sm: '1.3rem', md: '1.5rem' },
                textAlign: { xs: 'center', md: 'left' }
              }}
            >
              The complete employee management platform. Automate payroll, streamline attendance, 
              manage claims, and boost productivity with intelligent workforce analytics.
            </Typography>
            <Box sx={{ mb: 4 }}>
              {[
                '50% faster payroll processing with zero errors', 
                '90% reduction in paperwork & manual tasks', 
                'Real-time workforce analytics & insights',
                'Automated tax calculations & compliance',
                'Enterprise-grade security & data protection'
              ].map((benefit, index) => (
                <Typography key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1.5, color: '#333', fontSize: '1.1rem', fontWeight: 500 }}>
                  <CheckCircle sx={{ color: '#FFDE21', mr: 2, fontSize: 24 }} />
                  {benefit}
                </Typography>
              ))}
            </Box>
            <Box sx={{ 
              display: 'flex', 
              gap: { xs: 1, sm: 2 }, 
              flexWrap: 'wrap',
              justifyContent: { xs: 'center', md: 'flex-start' }
            }}>
              <Button 
                variant="contained" 
                size="large" 
                sx={{ 
                  px: { xs: 3, sm: 5 }, 
                  py: { xs: 1.5, sm: 2 }, 
                  fontSize: { xs: '1rem', sm: '1.2rem' }, 
                  fontWeight: 'bold',
                  bgcolor: '#FFDE21', 
                  '&:hover': { bgcolor: '#F4D03F', transform: 'translateY(-2px)' },
                  transition: 'all 0.3s ease',
                  borderRadius: 3,
                  minWidth: { xs: '140px', sm: 'auto' }
                }}
                onClick={() => navigate('/login')}
              >
                Start Free Trial
              </Button>
              <Button 
                variant="outlined" 
                size="large" 
                sx={{ 
                  px: { xs: 3, sm: 5 }, 
                  py: { xs: 1.5, sm: 2 }, 
                  fontSize: { xs: '1rem', sm: '1.2rem' }, 
                  fontWeight: 'bold',
                  borderColor: '#FFDE21', 
                  color: '#FFDE21',
                  borderRadius: 3,
                  '&:hover': { 
                    borderColor: '#F4D03F', 
                    bgcolor: 'rgba(255, 222, 33, 0.1)',
                    transform: 'translateY(-2px)'
                  },
                  transition: 'all 0.3s ease',
                  minWidth: { xs: '120px', sm: 'auto' }
                }}
                onClick={() => setDemoFormOpen(true)}
                startIcon={<PlayArrow />}
              >
                View Demo
              </Button>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box 
              sx={{ 
                position: 'relative',
                height: { xs: 300, sm: 400, md: 600 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                mt: { xs: 2, md: 0 }
              }}
            >
              {images.map((image, index) => (
                <Box
                  key={index}
                  sx={{
                    position: 'absolute',
                    width: { xs: '100%', sm: '90%', md: '650px' },
                    height: { xs: '80%', sm: '85%', md: '480px' },
                    right: { xs: 0, md: -80 },
                    borderRadius: 3,
                    overflow: 'hidden',
                    opacity: currentImage === index ? 1 : 0,
                    transition: 'opacity 0.8s ease-in-out',
                    zIndex: currentImage === index ? 2 : 1
                  }}
                >
                  <img 
                    src={image} 
                    alt={`Dashboard ${index + 1}`}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                </Box>
              ))}
              <Box 
                sx={{
                  position: 'absolute',
                  bottom: { xs: 10, md: -40 },
                  left: '50%',
                  transform: 'translateX(-50%)',
                  display: 'flex',
                  gap: 1,
                  zIndex: 3
                }}
              >
                {images.map((_, index) => (
                  <Box
                    key={index}
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      bgcolor: currentImage === index ? '#FFDE21' : 'rgba(244, 208, 63, 0.5)',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        bgcolor: '#F4D03F',
                        transform: 'scale(1.2)'
                      }
                    }}
                    onClick={() => setCurrentImage(index)}
                  />
                ))}
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>

      {/* Features Section - Z-Pattern Center */}
      <Box id="features" sx={{ bgcolor: 'white', py: 8 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" align="center" sx={{ mb: 2, fontWeight: 'bold', color: '#333' }}>
            Everything You Need to Manage Your Workforce
          </Typography>
          <Typography variant="h6" align="center" sx={{ mb: 6, color: '#666' }}>
            Powerful features designed for modern businesses
          </Typography>
          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card 
                  sx={{ 
                    height: '100%', 
                    textAlign: 'center', 
                    p: 3,
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 12px 24px rgba(0,0,0,0.15)'
                    }
                  }}
                >
                  <CardContent>
                    <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                      {feature.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Moving Text Marquee */}
      <Box sx={{ bgcolor: '#FFDE21', py: 2, overflow: 'hidden' }}>
        <Box
          sx={{
            display: 'flex',
            animation: 'marquee 60s linear infinite',
            whiteSpace: 'nowrap',
            '@keyframes marquee': {
              '0%': { transform: 'translateX(100%)' },
              '100%': { transform: 'translateX(-100%)' }
            }
          }}
        >
          <Typography
            variant="h6"
            sx={{
              color: '#333',
              fontWeight: 600,
              mx: 4,
              display: 'inline-block'
            }}
          >
            Trusted by 2,500+ Companies Worldwide • 99.9% Uptime Guaranteed • 24/7 Expert Support • SOC 2 Compliant • GDPR Ready • Enterprise Security • Real-time Analytics • Automated Compliance • Zero Setup Fees • 30-Day Free Trial • Trusted by 2,500+ Companies Worldwide • 99.9% Uptime Guaranteed • 24/7 Expert Support • SOC 2 Compliant • GDPR Ready • Enterprise Security • Real-time Analytics • Automated Compliance • Zero Setup Fees • 30-Day Free Trial •
          </Typography>
        </Box>
      </Box>

      {/* Client Logos Marquee */}
      <Box sx={{ bgcolor: 'white', py: 8, overflow: 'hidden' }}>
        <Typography variant="h4" align="center" sx={{ mb: 6, fontWeight: 'bold', color: '#333' }}>
          Trusted by Leading Companies
        </Typography>
        <Box
          sx={{
            display: 'flex',
            animation: 'marqueeReverse 50s linear infinite',
            '@keyframes marqueeReverse': {
              '0%': { transform: 'translateX(-100%)' },
              '100%': { transform: 'translateX(100%)' }
            }
          }}
        >
          {[...clientLogos, ...clientLogos].map((logo, index) => (
            <Box
              key={index}
              sx={{
                minWidth: 200,
                height: 120,
                mx: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                filter: 'grayscale(100%)',
                transition: 'filter 0.3s ease',
                '&:hover': { filter: 'grayscale(0%)' }
              }}
            >
              <img
                src={logo}
                alt={`Client ${index + 1}`}
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain'
                }}
              />
            </Box>
          ))}
        </Box>
      </Box>

      {/* Partners Marquee */}
      <Box sx={{ bgcolor: '#FFFACD', py: 8, overflow: 'hidden' }}>
        <Typography variant="h4" align="center" sx={{ mb: 6, fontWeight: 'bold', color: '#333' }}>
          Our Technology Partners
        </Typography>
        <Box
          sx={{
            display: 'flex',
            animation: 'marquee 40s linear infinite',
            '@keyframes marquee': {
              '0%': { transform: 'translateX(100%)' },
              '100%': { transform: 'translateX(-100%)' }
            }
          }}
        >
          {[...partnerLogos, ...partnerLogos].map((logo, index) => (
            <Box
              key={index}
              sx={{
                minWidth: 180,
                height: 100,
                mx: 5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                filter: 'grayscale(100%)',
                transition: 'filter 0.3s ease',
                '&:hover': { filter: 'grayscale(0%)' }
              }}
            >
              <img
                src={logo}
                alt={`Partner ${index + 1}`}
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  objectFit: 'contain'
                }}
              />
            </Box>
          ))}
        </Box>
      </Box>

      {/* Testimonials Section */}
      <Container id="testimonials" maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" align="center" sx={{ mb: 2, fontWeight: 'bold', color: '#333' }}>
          What Our Customers Say
        </Typography>
        <Typography variant="h6" align="center" sx={{ mb: 6, color: '#666' }}>
          Real results from real businesses
        </Typography>
        <Grid container spacing={4}>
          {testimonials.map((testimonial, index) => (
            <Grid item xs={12} md={6} key={index}>
              <Card 
                sx={{ 
                  p: 4, 
                  height: '100%',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: '0 12px 24px rgba(0,0,0,0.15)'
                  }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <Avatar sx={{ mr: 2, bgcolor: '#FFDE21', width: 56, height: 56 }}>
                    {testimonial.name.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {testimonial.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {testimonial.role} at {testimonial.company}
                    </Typography>
                    <Rating value={testimonial.rating} readOnly size="small" sx={{ mt: 0.5 }} />
                  </Box>
                </Box>
                <Typography variant="body1" sx={{ fontStyle: 'italic', fontSize: '1.1rem', lineHeight: 1.6 }}>
                  "{testimonial.text}"
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
        
        {/* Trust Signals */}
        <Box sx={{ textAlign: 'center', mt: 8 }}>
          <Typography variant="h4" sx={{ mb: 4, fontWeight: 'bold', color: '#333' }}>
            Join 2,500+ Growing Companies
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 2, mb: 6 }}>
            <Chip label="SOC 2 Compliant" sx={{ bgcolor: '#FFDE21', color: '#333', fontWeight: 600, fontSize: '1rem', py: 2 }} />
            <Chip label="GDPR Ready" sx={{ bgcolor: '#FFDE21', color: '#333', fontWeight: 600, fontSize: '1rem', py: 2 }} />
            <Chip label="99.9% Uptime" sx={{ bgcolor: '#FFDE21', color: '#333', fontWeight: 600, fontSize: '1rem', py: 2 }} />
            <Chip label="24/7 Support" sx={{ bgcolor: '#FFDE21', color: '#333', fontWeight: 600, fontSize: '1rem', py: 2 }} />
          </Box>
          <Box ref={counterRef} sx={{ display: 'flex', justifyContent: 'center', gap: 6, alignItems: 'center' }}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h2" sx={{ fontWeight: 'bold', color: '#FFDE21' }}>{counters.customers.toLocaleString()}+</Typography>
              <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>Happy Customers</Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h2" sx={{ fontWeight: 'bold', color: '#FFDE21' }}>{counters.rating}</Typography>
              <Rating value={5} readOnly size="large" />
              <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>Customer Rating</Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h2" sx={{ fontWeight: 'bold', color: '#FFDE21' }}>{counters.countries}+</Typography>
              <Typography variant="body1" color="text.secondary" sx={{ fontWeight: 500 }}>Countries</Typography>
            </Box>
          </Box>
        </Box>
      </Container>

      {/* CTA Section - Z-Pattern Bottom Right */}
      <Box id="contact" sx={{ bgcolor: '#FFDE21', color: '#333', py: 8 }}>
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <Typography variant="h3" sx={{ mb: 2, fontWeight: 'bold' }}>
            Ready to Transform Your HR Operations?
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
            Start your 30-day free trial today. No credit card required. Setup in 5 minutes!
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Button 
              variant="contained" 
              size="large" 
              sx={{ 
                bgcolor: '#333', 
                color: 'white', 
                px: 5, 
                py: 2, 
                fontSize: '1.2rem',
                fontWeight: 'bold',
                borderRadius: 3,
                '&:hover': { bgcolor: '#555', transform: 'translateY(-2px)' },
                transition: 'all 0.3s ease'
              }}
              onClick={() => navigate('/login')}
            >
              Start Free Trial Now
            </Button>
            <Button 
              variant="outlined" 
              size="large" 
              sx={{ 
                borderColor: '#333', 
                color: '#333', 
                px: 5, 
                py: 2, 
                fontSize: '1.2rem',
                fontWeight: 'bold',
                borderRadius: 3,
                '&:hover': { 
                  borderColor: '#333', 
                  bgcolor: 'rgba(51,51,51,0.1)',
                  transform: 'translateY(-2px)'
                },
                transition: 'all 0.3s ease'
              }}
              onClick={() => setDemoFormOpen(true)}
              startIcon={<PlayArrow />}
            >
              View Demo
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ bgcolor: '#333', color: 'white', py: 8 }}>
        <Container maxWidth="lg">
          <Grid container spacing={6}>
            <Grid item xs={12} md={4}>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold', color: '#FFDE21' }}>
                Onboard360
              </Typography>
              <Typography variant="body1" sx={{ mb: 3, opacity: 0.9, lineHeight: 1.6 }}>
                The complete employee management solution for modern businesses. Transform your HR operations with our comprehensive platform.
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Chip label="Enterprise Ready" sx={{ bgcolor: '#FFDE21', color: '#333', fontWeight: 600 }} />
                <Chip label="Cloud Based" sx={{ bgcolor: '#F4D03F', color: '#333', fontWeight: 600 }} />
              </Box>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', color: '#FFDE21' }}>
                Solutions
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: 'pointer', '&:hover': { color: '#FFDE21' } }}>Employee Management</Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: 'pointer', '&:hover': { color: '#FFDE21' } }}>Payroll Automation</Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: 'pointer', '&:hover': { color: '#FFDE21' } }}>Time Tracking</Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: 'pointer', '&:hover': { color: '#FFDE21' } }}>Performance Reviews</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', color: '#FFDE21' }}>
                Company
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: 'pointer', '&:hover': { color: '#FFDE21' } }}>About Us</Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: 'pointer', '&:hover': { color: '#FFDE21' } }}>Careers</Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: 'pointer', '&:hover': { color: '#FFDE21' } }}>Contact</Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, cursor: 'pointer', '&:hover': { color: '#FFDE21' } }}>Support</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', color: '#FFDE21' }}>
                Get Started Today
              </Typography>
              <Typography variant="body2" sx={{ mb: 3, opacity: 0.9 }}>
                Ready to transform your HR operations? Start your free trial now.
              </Typography>
              <Button 
                variant="contained" 
                sx={{ 
                  bgcolor: '#FFDE21', 
                  color: '#333',
                  fontWeight: 'bold',
                  px: 4,
                  py: 1.5,
                  '&:hover': { bgcolor: '#F4D03F', transform: 'translateY(-2px)' },
                  transition: 'all 0.3s ease'
                }}
                onClick={() => navigate('/login')}
              >
                Start Free Trial
              </Button>
            </Grid>
          </Grid>
          <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.1)', mt: 6, pt: 4, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>
              © 2024 Onboard360. All rights reserved. | Privacy Policy | Terms of Service
            </Typography>
          </Box>
        </Container>
      </Box>

      {/* Video Demo Modal */}
      <Dialog 
        open={videoOpen} 
        onClose={() => setVideoOpen(false)} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: '#333',
            borderRadius: 2
          }
        }}
      >
        <Box sx={{ position: 'relative', bgcolor: '#333' }}>
          <IconButton
            onClick={() => setVideoOpen(false)}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              color: 'white',
              bgcolor: 'rgba(0,0,0,0.5)',
              zIndex: 1,
              '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' }
            }}
          >
            <Close />
          </IconButton>
          <DialogContent sx={{ p: 0 }}>
            <Box sx={{ position: 'relative', paddingTop: '56.25%' }}>
              <video
                controls
                autoPlay
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  borderRadius: '8px'
                }}
              >
                <source src={demoVideo} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </Box>
          </DialogContent>
        </Box>
      </Dialog>

      {/* Demo Request Form */}
      <DemoRequestForm 
        open={demoFormOpen} 
        onClose={() => setDemoFormOpen(false)}
        onSuccess={() => {
          setDemoFormOpen(false);
          setVideoOpen(true);
        }}
      />
    </Box>
  );
};

export default LandingPage;