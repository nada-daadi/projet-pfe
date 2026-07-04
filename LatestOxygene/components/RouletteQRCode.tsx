import React, {useEffect, useRef, useState} from 'react';
import {View, Button, ActivityIndicator, StyleSheet} from 'react-native';
import SvgQRCode from 'react-native-qrcode-svg';
import {captureRef} from 'react-native-view-shot';
import {Audio} from 'expo-av';
import {Toast} from '@ant-design/react-native';
import Text from './Text';
import {FontAwesome} from '@expo/vector-icons';
import Block from './Block';
import {useTheme, useTranslation} from '../hooks';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import AnimatedLottieView from 'lottie-react-native';
import {useIsFocused} from '@react-navigation/native';
import AWS from 'aws-sdk';
import {Buffer} from 'buffer';
import {useSelector} from 'react-redux';
import axios from 'axios';

AWS.config.update({
  accessKeyId: 'YOUR_AWS_KEY',
  secretAccessKey: 'YOUR_AWS_KEY',
  region: 'us-east-1',
});

const s3 = new AWS.S3();

const QRCodeGenerator = ({token}) => {
  const [soundObject, setSoundObject] = useState(() => new Audio.Sound());
  const [isPlaying, setIsPlaying] = useState(false); // Track audio playback status
  const {t} = useTranslation();
  const isFocused = useIsFocused();
  const [uploaded, setUploaded] = useState(false); // Track audio playback status
  const auth = useSelector((state) => state.authReducer);

  useEffect(() => {}, [isFocused]);

  const qrCodeRef = useRef();
  const [isSaving, setIsSaving] = useState(false);
  const {colors, gradients} = useTheme();

  const playSound = async () => {
    try {
      await soundObject.loadAsync(
        require('../assets/audio/Roulette_Sound.wav'),
      );

      await soundObject.playAsync();
      Toast.removeAll();
      Toast.info({
        content: (
          <View>
            <Text color={'#00FF00'} center marginHorizontal={30} semibold>
              {t('games.rouletteCongrats')}
            </Text>
            <Text marginTop={5} color={'#00FF00'} center semibold>
              <FontAwesome name="check-circle" size={20} />
            </Text>
          </View>
        ),
        mask: false,
        duration: 2,
      });
      setIsPlaying(true); // Set audio playback status to true when started

      // Handle cleanup when the task completes or the app comes to foreground
      soundObject.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish || status.isPlaying === false) {
          // Perform cleanup actions here
          Audio.setAudioModeAsync({staysActiveInBackground: false});
          // Set audio playback status to false when stopped
        }
      });
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    Toast.loading({
      content: 'Loading...',
      duration: 1,
      mask: false,
    });
    playSound();
  }, []);

  useEffect(() => {
    if (qrCodeRef.current) handleDownloadInitial();
  }, [qrCodeRef.current]);

  const handleDownload = async () => {
    setIsSaving(true);
    try {
      // Capture the QR code as a PNG image
      const uri = await captureRef(qrCodeRef, {
        format: 'png',
        quality: 1,
      });

      // Define file path in the document directory
      const fileName = `qr_code_${Date.now()}.png`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;

      // Move the file to the app's document directory
      await FileSystem.moveAsync({
        from: uri,
        to: filePath,
      });
      uploaded === false && uploadImage(filePath);

      // Share the file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath);
      } else {
        console.log('Sharing is not available on this device.');
      }
      setIsSaving(false);
    } catch (error) {
      console.error('Error saving or sharing QR code:', error);
    }
  };

  const sendDataToApi = (data) => {
    const apiUrl =
      'https://7qhcbncwbj.execute-api.us-east-1.amazonaws.com/dev/oxygenefm/games/roulette/67629449af51ef29e8aebae8';
    axios
      .post(apiUrl, data)
      .then((response) => {
        console.log('Response from server:', response.data);

        return response.data;
      })
      .catch((error) => {
        console.log('Error sending POST request:', error);

        throw error;
      });
  };

  const handleDownloadInitial = async () => {
    try {
      sendDataToApi({numberOfTries: 0});
      // Capture the QR code as a PNG image
      const uri = await captureRef(qrCodeRef, {
        format: 'png',
        quality: 1,
      });

      // Define file path in the document directory
      const fileName = `qr_code_${Date.now()}.png`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;

      // Move the file to the app's document directory
      await FileSystem.moveAsync({
        from: uri,
        to: filePath,
      });
      uploaded === false && uploadImage(filePath);
    } catch (error) {
      console.error('Error saving or sharing QR code:', error);
    }
  };

  const uploadImage = async (imageURI) => {
    if (!imageURI) return;
    console.log('Uploading image...');

    try {
      // Read the image as base64
      const fileContentBase64 = await FileSystem.readAsStringAsync(imageURI, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Convert the base64 string to a buffer
      const fileContentBuffer = Buffer.from(fileContentBase64, 'base64');

      // Define S3 upload parameters
      const params = {
        Bucket: 'radiooxygenefm', // Replace with your S3 bucket name
        Key: `Images/${auth.user.name}_${Date.now()}.png`, // Change the file extension accordingly
        Body: fileContentBuffer,
        ContentType: 'image/png', // Set appropriate content type
        ACL: 'public-read', // Make the image public for easy access
      };

      // Upload the image to S3
      s3.upload(params, async (err, data) => {
        if (err) {
          console.error('Error uploading image:', err);
        } else {
          console.log('Successfully uploaded image:', data.Location);
          setUploaded(true);

          // Optionally customize the name based on user data (same as you did for audio)
          let name = 'Oxygene App: Nouveau QR code reçu';
        }
      });
    } catch (error) {
      console.error('Error during upload:', error);
    }
  };

  return (
    <Block
      scroll
      showsVerticalScrollIndicator={false}
      width={'90%'}
      marginTop={'-7%'}>
      {isPlaying && ( // Render content only when audio is playing
        <View>
          <AnimatedLottieView
            source={require('../assets/videos/Confetti.json')}
            autoPlay={true}
            loop={false}
            style={{
              position: 'absolute',
              left: '-5%',
              top: '0%',
              width: 350,
            }}
          />
          <Text center h4 color={colors.success}>
            {t('games.rouletteCongratsTitle')}
          </Text>
          <Text bold h5 center color={colors.success} marginVertical={5}>
            {t('games.rouletteCongratsSubTitle')}
          </Text>
          <Text size={12} center marginVertical={10} color={colors.info}>
            <FontAwesome name="info-circle" size={16} />
            {' ' + t('games.rouletteCongratsTip')}
            <Text
              size={13}
              color={colors.info}
              bold
              style={{textDecorationLine: 'underline'}}
              onPress={() => handleDownload()}>
              {t('games.rouletteCongratsTipDownload')}
            </Text>
          </Text>

          <View
            ref={qrCodeRef}
            collapsable={false}
            style={styles.qrCodeContainer}>
            <SvgQRCode
              value={JSON.stringify(token)}
              size={310}
              backgroundColor="transparent"
              logo={require('../assets/images/Small_Logo_Oxygene.png')}
              logoSize={50} // Size of the logo
              logoBackgroundColor="rgba(255,255,255,0.2)" // Background color of the logo
              logoBorderRadius={20}
              quietZone={10}
              enableLinearGradient={true} // Enable gradient (requires additional setup)
              gradientDirection={[0, 1, 1, 0]} // Direction of the gradient
              linearGradient={gradients.primary} // Dark Blue to Light Blue
            />
          </View>
          <Block marginBottom={15} style={{alignItems: 'center'}}>
            <Button
              title={t('games.rouletteCongratsButton')}
              onPress={handleDownload}
              disabled={isSaving}
            />
          </Block>

          {isSaving && (
            <ActivityIndicator
              style={styles.loading}
              size="large"
              color="#0000ff"
            />
          )}
        </View>
      )}
    </Block>
  );
};

const styles = StyleSheet.create({
  qrCodeContainer: {
    marginBottom: 20,
    alignItems: 'center',
  },
  loading: {
    marginTop: 10,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
});

export default QRCodeGenerator;

// import React, {useEffect, useRef, useState} from 'react';
// import {View, Button, Alert, ActivityIndicator, StyleSheet} from 'react-native';
// import SvgQRCode from 'react-native-qrcode-svg';
// import * as MediaLibrary from 'expo-media-library';
// import {captureRef} from 'react-native-view-shot';
// import {Audio} from 'expo-av';
// import {Toast} from '@ant-design/react-native';
// import Text from './Text';
// import {FontAwesome} from '@expo/vector-icons';
// import Block from './Block';
// import {useTheme, useTranslation} from '../hooks';
// import ConfettiCannon from 'react-native-confetti-cannon';

// const QRCodeGenerator = ({token}) => {
//   const [soundObject, setSoundObject] = useState(() => new Audio.Sound());
//   const [isPlaying, setIsPlaying] = useState(false); // Track audio playback status
//   const {t} = useTranslation();

//   const qrCodeRef = useRef();
//   const [isSaving, setIsSaving] = useState(false);
//   const {colors} = useTheme();

//   const playSound = async () => {
//     try {
//       await soundObject.loadAsync(
//         require('../assets/audio/Roulette_Sound.wav'),
//       );

//       await soundObject.playAsync();
//       Toast.removeAll();
//       Toast.info({
//         content: (
//           <View>
//             <Text color={'#00FF00'} center marginHorizontal={30} semibold>
//               {t('games.rouletteCongrats')}
//             </Text>
//             <Text marginTop={5} color={'#00FF00'} center semibold>
//               <FontAwesome name="check-circle" size={20} />
//             </Text>
//           </View>
//         ),
//         mask: false,
//       });
//       setIsPlaying(true); // Set audio playback status to true when started

//       // Handle cleanup when the task completes or the app comes to foreground
//       soundObject.setOnPlaybackStatusUpdate((status) => {
//         if (status.didJustFinish || status.isPlaying === false) {
//           // Perform cleanup actions here
//           Audio.setAudioModeAsync({staysActiveInBackground: false});
//           // Set audio playback status to false when stopped
//         }
//       });
//     } catch (err) {
//       console.log(err);
//     }
//   };

//   useEffect(() => {
//     Toast.loading({
//       content: 'Loading...',
//       duration: 1,
//       mask: false,
//     });
//     playSound();
//   }, []);

//   const handleDownload = async () => {
//     setIsSaving(true);
//     try {
//       // Capture the QR code view as an image
//       const uri = await captureRef(qrCodeRef, {
//         format: 'png',
//         quality: 1,
//       });

//       // Get permissions to write to media library
//       const {status} = await MediaLibrary.requestPermissionsAsync();
//       if (status !== 'granted') {
//         Alert.alert(
//           'Permission Required',
//           'Please grant media library permissions to save the QR code.',
//         );
//         setIsSaving(false);
//         return;
//       }

//       // Save the image to the media library
//       const asset = await MediaLibrary.createAssetAsync(uri);
//       await MediaLibrary.createAlbumAsync('QRCode', asset, false);
//       Toast.info({
//         content: (
//           <View>
//             <Text
//               color={'#00FF00'}
//               center
//               marginHorizontal={30}
//               marginBottom={20}
//               semibold>
//               {t('games.rouletteQRCodeSuccessTitle')}
//             </Text>
//             <Text
//               color={'#00FF00'}
//               center
//               size={11}
//               marginHorizontal={30}
//               marginBottom={10}
//               semibold>
//               {t('games.rouletteQRCodeSuccess')}
//             </Text>
//             <Text marginTop={5} color={'#00FF00'} center semibold>
//               <FontAwesome name="check-circle" size={20} />
//             </Text>
//           </View>
//         ),
//         mask: false,
//         duration: 10,
//       });
//       //   Alert.alert('Success', 'QR Code saved to your photos!');
//     } catch (error) {
//       console.log(error);
//       Toast.info({
//         content: (
//           <View>
//             <Text
//               marginBottom={10}
//               color={'#FF0000'}
//               center
//               marginHorizontal={20}
//               semibold>
//               {t('games.rouletteQRCodeErrorTitle')}
//             </Text>
//             <Text color={'#FF0000'} center marginHorizontal={20} semibold>
//               {t('games.rouletteQRCodeError1')}
//             </Text>
//             <Text color={'#FF0000'} center marginHorizontal={20} semibold>
//               {t('games.rouletteQRCodeError2')}
//             </Text>
//             <Text color={'#FF0000'} center>
//               <FontAwesome name="exclamation-circle" size={20} />
//             </Text>
//           </View>
//         ),
//         mask: false,
//         duration: 15,
//       });
//       //   Alert.alert('Error', 'Failed to save QR Code');
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   return (
//     <Block width={'90%'} marginTop={'-7%'}>
//       <ConfettiCannon
//         fadeOut={true}
//         count={200}
//         origin={{x: -80, y: 0}}
//         explosionSpeed={0}
//         fallSpeed={3000}
//       />
//       {isPlaying && ( // Render content only when audio is playing
//         <View>
//           <Text center h4 color={colors.success}>
//             {t('games.rouletteCongratsTitle')}
//           </Text>
//           <Text bold h5 center color={colors.success} marginVertical={5}>
//             {t('games.rouletteCongratsSubTitle')}
//           </Text>
//           <Text size={12} center marginVertical={10} color={colors.info}>
//             <FontAwesome name="info-circle" size={16} />
//             {' ' + t('games.rouletteCongratsTip')}
//             <Text
//               size={13}
//               color={colors.info}
//               bold
//               style={{textDecorationLine: 'underline'}}
//               onPress={() => handleDownload()}>
//               {t('games.rouletteCongratsTipDownload')}
//             </Text>
//           </Text>

//           <View
//             ref={qrCodeRef}
//             collapsable={false}
//             style={styles.qrCodeContainer}>
//             <SvgQRCode
//               value={JSON.stringify(token)}
//               size={310}
//               backgroundColor="transparent"
//               logo={require('../assets/images/Small_Logo_Oxygene.png')}
//               logoSize={50} // Size of the logo
//               logoBackgroundColor="rgba(212,175,55,0.4)" // Background color of the logo
//               logoBorderRadius={20}
//               quietZone={10}
//               enableLinearGradient={true} // Enable gradient (requires additional setup)
//               gradientDirection={[0, 1, 1, 0]} // Direction of the gradient
//               linearGradient={['yellow', 'blue']} // Dark Blue to Light Blue
//             />
//           </View>
//           <Block marginBottom={10} style={{alignItems: 'center'}}>
//             <Button
//               title={t('games.rouletteCongratsButton')}
//               onPress={handleDownload}
//               disabled={isSaving}
//             />
//           </Block>

//           {isSaving && (
//             <ActivityIndicator
//               style={styles.loading}
//               size="large"
//               color="#0000ff"
//             />
//           )}
//         </View>
//       )}
//     </Block>
//   );
// };

// const styles = StyleSheet.create({
//   qrCodeContainer: {
//     marginBottom: 20,
//     alignItems: 'center',
//   },
//   loading: {
//     marginTop: 10,
//   },
//   content: {
//     alignItems: 'center',
//     paddingHorizontal: 20,
//   },
// });

// export default QRCodeGenerator;
