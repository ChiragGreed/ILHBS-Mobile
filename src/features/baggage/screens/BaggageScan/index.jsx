import { useEffect, useState } from 'react';
import { View, Text, SafeAreaView, StatusBar, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { styles, COLORS } from './styles/style';
import useAuth from '../../../auth/hooks/useAuth';
import FindBagTag from '../../components/FindBagTag';
import Bagdetail from '../../components/BagDetail';
import { pickDocumentImage } from '../../utils/documentPicker';
import VR_Call_Initiation from '../../components/VR_Call_Initiation';
import { connectSignaling } from '../../../calls/services/signalingService'

const BaggageScan = () => {
  const router = useRouter();
  const [bagDetails, setBagDetails] = useState(null);
  const [activeStep, setActiveStep] = useState(1);

  const { getMeHandler } = useAuth();

  useEffect(() => {
    let isMounted = true;

    const checkAuthentication = async () => {
      try {
        const isAuthenticated = await getMeHandler();
        if (isMounted && isAuthenticated === false) {
          router.replace('/airline-login');
        }
      } catch (error) {
        console.error('Unable to verify airline session:', error);
      }
    };

    checkAuthentication();
    return () => {
      isMounted = false;
    };
  }, [getMeHandler, router]);

  useEffect(() => {
    const socket = connectSignaling();

    const handleConnect = () => {
      console.log('Socket connected successfully!');
      console.log('Socket ID:', socket.id);
    };

    const handleConnectError = (error) => {
      console.log('Socket connection failed:', error.message);
    };

    const handleDisconnect = (reason) => {
      console.log('Socket disconnected:', reason);
    };

    socket.on('connect', handleConnect);
    socket.on('connect_error', handleConnectError);
    socket.on('disconnect', handleDisconnect);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('connect_error', handleConnectError);
      socket.off('disconnect', handleDisconnect);
    };
  }, []);

  const handlePickBagTagFile = () => {
    return pickDocumentImage();
  };

  const handlePickBoardingPassFile = () => {
    return pickDocumentImage();
  };

  const handleSignOut = () => {
    // TODO: Clear session tokens / auth state before navigating
    router.replace('/airline-login');
  };

  const handleBagFound = (details) => {
    setBagDetails(details);
    setActiveStep(2);
  };

  const handleBackToSearch = () => {
    setBagDetails(null);
    setActiveStep(1);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.headerBg} translucent />

      {/* ── Top Header Bar ── */}
      <View style={styles.topBar}>
        <Image
          source={require('@/assets/images/dial-logo.png')}
          style={styles.brandLogo}
          resizeMode="contain"
          accessibilityLabel="Delhi Indira Gandhi International Airport"
        />
        <Text style={styles.topBarPortalLabel}>In-Line Baggage Screening Portal</Text>
      </View>

      {bagDetails && activeStep === 3 ? (
        <VR_Call_Initiation
          bagDetails={bagDetails}
          handleSignOut={handleSignOut}
          onBack={() => setActiveStep(2)}
          onPickBagTagFile={handlePickBagTagFile}
          onPickBoardingPassFile={handlePickBoardingPassFile}
        />
      ) : bagDetails ? (
        <Bagdetail
          bagDetails={bagDetails}
          handleSignOut={handleSignOut}
          onBack={handleBackToSearch}
          onContinue={() => setActiveStep(3)}
        />
      ) : (
        <FindBagTag
          handleSignOut={handleSignOut}
          onBagFound={handleBagFound}
        />
      )}
    </SafeAreaView>
  );
};

export default BaggageScan;
