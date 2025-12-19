import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { LoginSignUpTabs } from '@/components/LoginSignUpTabs';
import { OTPVerification } from '@/components/OTPVerification';
import { ProfileDetails } from '@/components/ProfileDetails';
import { SelectCategory } from '@/components/SelectCategory';
import { SelectLanguage } from '@/components/SelectLanguage';
import { ProfileCompletedModal } from '@/components/ProfileCompletedModal';

type Screen = 'auth' | 'otp' | 'profile' | 'category' | 'language';

interface TempProfileData {
  title: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  alternate_phone: string;
  category: string;
  language: string;
}

export default function AuthFlow() {
  const router = useRouter();
  const { state, signUp, login, sendOTP, verifyOTP, completeProfile, clearError } = useAuth();
  const [currentScreen, setCurrentScreen] = useState<Screen>('auth');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [tempData, setTempData] = useState<Partial<TempProfileData>>({
    title: 'Mr.',
    category: 'individual',
    language: 'en',
  });
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    if (state.user && state.user.profile_complete) {
      router.replace('/home');
    }
  }, [state.user, router]);

  const handleAuthSubmit = async (isLogin: boolean, phone: string, password: string) => {
    clearError();
    setPhoneNumber(phone);
    const result = isLogin
      ? await login(phone, password)
      : await signUp(phone, password);

    if (result.success) {
      // Check if user has complete profile
      if (result.user?.profile_complete) {
        // User with complete profile can login directly (no OTP needed)
        router.replace('/home');
        return;
      }

      // For login: if profile incomplete, redirect to category selection
      if (isLogin && result.user && !result.user.profile_complete) {
        setCurrentScreen('category');
        return;
      }

      // For signup: new users need OTP verification
      const otpResult = await sendOTP(phone);
      if (otpResult.success) {
        setCurrentScreen('otp');
      }
    }
  };

  const handleOTPVerify = async (otp: string) => {
    clearError();
    const result = await verifyOTP(phoneNumber, otp);
    if (result.success) {
      if (result.user?.profile_complete) {
        router.replace('/home');
      } else {
        // After OTP verification, go to category selection first
        setCurrentScreen('category');
      }
    }
  };

  const handleProfileSubmit = async (data: {
    title: string;
    first_name: string;
    middle_name: string;
    last_name: string;
    alternate_phone: string;
    email?: string;
    state?: string;
    district?: string;
    tahsil?: string;
    designation?: string;
    political_party?: string;
  }) => {
    clearError();
    // Combine all data: category, language, and profile details
    const finalData = {
      ...tempData,
      ...data,
    };
    
    const result = await completeProfile(finalData as Partial<any>);
    if (result.success) {
      setShowSuccessModal(true);
    }
  };

  const handleCategorySubmit = async (category: string) => {
    clearError();
    setTempData(prev => ({
      ...prev,
      category,
    }));
    setCurrentScreen('language');
  };

  const handleLanguageSubmit = async (language: string) => {
    clearError();
    setTempData(prev => ({
      ...prev,
      language,
    }));
    // After language selection, go to profile details
    setCurrentScreen('profile');
  };

  const handleGoHome = () => {
    setShowSuccessModal(false);
    router.replace('/home');
  };

  const handleBackFromOTP = () => {
    setCurrentScreen('auth');
    clearError();
  };

  return (
    <View style={styles.container}>
      {currentScreen === 'auth' && (
        <LoginSignUpTabs
          onLoginSubmit={(phone, password) => handleAuthSubmit(true, phone, password)}
          onSignUpSubmit={(phone, password) => handleAuthSubmit(false, phone, password)}
          loading={state.loading}
          error={state.error}
        />
      )}

      {currentScreen === 'otp' && (
        <OTPVerification
          phone={phoneNumber}
          onVerify={handleOTPVerify}
          onBack={handleBackFromOTP}
          loading={state.loading}
          error={state.error}
        />
      )}

      {currentScreen === 'profile' && (
        <ProfileDetails
          phone={phoneNumber}
          onContinue={handleProfileSubmit}
          loading={state.loading}
          error={state.error}
        />
      )}

      {currentScreen === 'category' && (
        <SelectCategory
          onContinue={handleCategorySubmit}
          loading={state.loading}
          error={state.error}
        />
      )}

      {currentScreen === 'language' && (
        <SelectLanguage
          onContinue={handleLanguageSubmit}
          loading={state.loading}
          error={state.error}
        />
      )}

      <ProfileCompletedModal
        visible={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        onGoHome={handleGoHome}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#221015', // backgroundDark
  },
});

