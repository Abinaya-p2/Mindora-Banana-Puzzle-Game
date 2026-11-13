import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Animated,
  Easing,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Platform,
  Image,
  ImageBackground,
  Switch,
  Alert,
  ImageSourcePropType,
  Modal,
  TextInput,
  KeyboardAvoidingView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getCurrentUser, getProfileImageUrl } from '../services/api';
import { NavigationTab } from '../navigation/navigation';

type Props = {
  navigation?: any; // swap for your typed React Navigation prop
};

const COLORS = {
  bar: '#E9E09B',
  yellow: '#FACC15',
  teal: '#0B6E99',
  ink: '#111A33',
  brown: '#5A4A22',
  muted: '#7A6F4A',
  cardBg: '#F2F1FF',
  cardBorder: '#2A2F4A',
  levelChip: '#F3DE7A',
  logoutBg: '#FDDADA',
  logoutText: '#C4161C',
  navBg: '#FFEFA8',
  navItem: '#F0D768',
  white: '#FFFFFF',
};

// TODO: replace with data from your API / auth state
const USER = {
  name: 'Player',
  email: '',
  level: 4,
  title: 'Solver',
  rank: 14,
  totalScore: 420,
  personalBest: 180,
  progression: 'Lvl 1 & 2',
  progressionStatus: 'Unlocked',
  winRate: 88,
  avatar: require('../assets/images/avatar_abi.png') as ImageSourcePropType,
};

type Trophy = {
  title: string;
  desc: string;
  image: ImageSourcePropType;
  tint: string;
  unlocked: boolean;
};

const TROPHIES: Trophy[] = [
  {
    title: 'Banana Apprentice',
    desc: 'Completed Level 1 initiation puzzle',
    image: require('../assets/images/trophy.png'),
    tint: COLORS.yellow,
    unlocked: true,
  },
  {
    title: 'Quick Calculator',
    desc: 'Answer correctly before the timer runs low', // TODO: replace with the real description
    image: require('../assets/images/check_badge.png'),
    tint: '#CFE8FF',
    unlocked: true,
  },
  {
    title: 'Bullseye 100%',
    desc: 'Submitted flawless score with zero errors',
    image: require('../assets/images/bullseye.png'),
    tint: '#FFE3B0',
    unlocked: true,
  },
  {
    title: 'Math Grandmaster',
    desc: 'Solve Level 3 Advanced logic challenges',
    image: require('../assets/images/math_brain.png'),
    tint: '#E1DFDC',
    unlocked: false,
  },
];

const NAV = [
  { tab: NavigationTab.HOME, label: 'Home', image: require('../assets/images/nav_home.png') },
  { tab: NavigationTab.RANKS, label: 'Ranks', image: require('../assets/images/nav_ranks.png') },
  { tab: NavigationTab.HISTORY, label: 'History', image: require('../assets/images/nav_history.png') },
  { tab: NavigationTab.PROFILE, label: 'Profile', image: require('../assets/images/nav_profile.png') },
] as const;

// Small floating animation for decorative game icons.
const AnimatedIcon = ({
  source,
  style,
  duration = 1800,
}: {
  source: ImageSourcePropType;
  style: any;
  duration?: number;
}) => {
  const floatValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(floatValue, {
          toValue: 1,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatValue, {
          toValue: 0,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [duration, floatValue]);

  return (
    <Animated.Image
      source={source}
      style={[
        style,
        {
          transform: [
            {
              translateY: floatValue.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -5],
              }),
            },
            {
              rotate: floatValue.interpolate({
                inputRange: [0, 1],
                outputRange: ['-3deg', '3deg'],
              }),
            },
          ],
        },
      ]}
      resizeMode="contain"
    />
  );
};

const MetricCard = ({
  label,
  icon,
  iconBg,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  iconBg: string;
  children: React.ReactNode;
}) => (
  <View style={styles.metricCard}>
    <View style={styles.metricTop}>
      <Text style={styles.metricLabel}>{label}</Text>
      <View style={[styles.metricIcon, { backgroundColor: iconBg }]}>{icon}</View>
    </View>
    {children}
  </View>
);

export default function ProfileScreen({ navigation }: Props) {
  const [soundOn, setSoundOn] = useState(true);
  const [musicOn, setMusicOn] = useState(true);
  const [vibrationOn, setVibrationOn] = useState(true);
  const [contrastOn, setContrastOn] = useState(false);
  const [user, setUser] = useState(USER);
  const [editVisible, setEditVisible] = useState(false);
  const [editName, setEditName] = useState(USER.name);
  const [editEmail, setEditEmail] = useState(USER.email);
  const insets = useSafeAreaInsets();
  const avatarScale = useRef(new Animated.Value(0.75)).current;

  useEffect(() => {
    Animated.spring(avatarScale, {
      toValue: 1,
      friction: 5,
      tension: 65,
      useNativeDriver: true,
    }).start();
  }, [avatarScale]);

  // Load the currently authenticated user whenever this screen becomes active.
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadCurrentUser = async () => {
        try {
          const currentUser = await getCurrentUser();

          if (!isActive) return;

          const remoteAvatar = getProfileImageUrl(currentUser.profile_image);

          setUser((previous) => ({
            ...previous,
            name: currentUser.username || previous.name,
            email: currentUser.email || '',
            ...(remoteAvatar ? { avatar: { uri: remoteAvatar } } : {}),
          }));

          setEditName(currentUser.username || '');
          setEditEmail(currentUser.email || '');
        } catch (error) {
          console.log('Unable to load current profile:', error);
          if (isActive) {
            Alert.alert(
              'Profile',
              'Unable to load your account details. Please check your login session and try again.'
            );
          }
        }
      };

      loadCurrentUser();

      return () => {
        isActive = false;
      };
    }, [])
  );

  const masteredCount = TROPHIES.filter((t) => t.unlocked).length;

  // Open the phone gallery and update both profile and header avatars.
  const changeAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission required',
          'Please allow photo library access to change your profile picture.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (!result.canceled && result.assets.length > 0) {
        setUser((current) => ({
          ...current,
          avatar: { uri: result.assets[0].uri },
        }));
      }
    } catch (error) {
      Alert.alert('Unable to open gallery', 'Please try again.');
    }
  };

  const openEditProfile = () => {
    setEditName(user.name);
    setEditEmail(user.email);
    setEditVisible(true);
  };

  const saveProfile = () => {
    const cleanName = editName.trim();
    const cleanEmail = editEmail.trim();

    if (!cleanName || !cleanEmail) {
      Alert.alert('Missing details', 'Please enter both your name and email.');
      return;
    }

    setUser((current) => ({ ...current, name: cleanName, email: cleanEmail }));
    setEditVisible(false);
  };

  const handleTabPress = (tab: NavigationTab) => {
    switch (tab) {
      case NavigationTab.HOME:
        navigation?.navigate?.('Dashboard');
        break;
      case NavigationTab.RANKS:
        navigation?.navigate?.('Leaderboard');
        break;
      case NavigationTab.HISTORY:
        navigation?.navigate?.('GameResult');
        break;
      case NavigationTab.PROFILE:
        navigation?.navigate?.('Profile');
        break;
      default:
        break;
    }
  };

  const handleLogout = () => {
    Alert.alert('Log out?', 'You will need to sign in again to continue your streak.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => navigation?.reset?.({ index: 0, routes: [{ name: 'Login' }] }),
      },
    ]);
  };

  return (
    <ImageBackground
      source={require('../assets/images/puzzle_yellow_background_2.png')}
      style={styles.root}
      resizeMode="cover"
    >
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bar} />

      {/* HEADER - same design as GameResult */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack?.()}
          activeOpacity={0.8}
        >
          <Ionicons name="chevron-back" size={29} color={COLORS.ink} />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.logo} numberOfLines={1}>
            {user.name || 'Player'}
          </Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {user.email || 'Your profile'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => navigation?.navigate?.('Profile')}
          activeOpacity={0.8}
        >
          <Image
            source={user.avatar || require('../assets/images/avatar_abi.png')}
            style={styles.headerAvatarImage}
            resizeMode="cover"
          />
        </TouchableOpacity>

      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Profile card */}
        <LinearGradient
          colors={['#FFF9E8', '#FFFDF7']}
          style={styles.profileCard}
        >
          <View style={styles.profileTopRow}>
            <View style={styles.avatarContainer}>
              <Animated.View style={{ transform: [{ scale: avatarScale }] }}>
                <Image
                  source={user.avatar || require('../assets/images/avatar_abi.png')}
                  style={styles.avatar}
                  resizeMode="cover"
                />
              </Animated.View>
              <TouchableOpacity
                style={styles.changeAvatarButton}
                onPress={changeAvatar}
                activeOpacity={0.85}
                accessibilityLabel="Change profile picture"
              >
                <Ionicons name="add" size={20} color={COLORS.white} />
              </TouchableOpacity>
            </View>

            <View style={styles.profileInfo}>
              <View style={styles.nameAndEditRow}>
                <Text style={styles.name} numberOfLines={1}>{user.name}</Text>
                <TouchableOpacity
                  style={styles.editProfileButton}
                  onPress={openEditProfile}
                  activeOpacity={0.85}
                >
                  <AnimatedIcon
                    source={require('../assets/images/edit_gamepad.png')}
                    style={styles.editGamepadIcon}
                    duration={1300}
                  />
                  <Text style={styles.editProfileButtonText}>Edit</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.email} numberOfLines={1}>{user.email}</Text>

              <View style={styles.levelChip}>
                <AnimatedIcon source={require('../assets/images/star_badge.png')} style={styles.levelStarIcon} duration={1500} />
                <Text style={styles.levelChipText}>
                  Level {USER.level} <Text style={styles.levelDot}>•</Text> {USER.title}
                </Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Career metrics */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Career Metrics</Text>
        </View>

        <View style={styles.metricsGrid}>
          <MetricCard
            label="Total Score"
            iconBg="#F9D95C"
            icon={<AnimatedIcon source={require('../assets/images/trophy.png')} style={styles.metricCartoonIcon} />}
          >
            <Text style={styles.metricValue}>
              {USER.totalScore} <Text style={styles.metricUnit}>pts</Text>
            </Text>
          </MetricCard>

          <MetricCard
            label="Personal Best"
            iconBg="#33BFFF"
            icon={<AnimatedIcon source={require('../assets/images/personal_best.png')} style={styles.metricCartoonIcon} />}
          >
            <Text style={styles.metricValue}>
              {USER.personalBest} <Text style={styles.metricUnit}>pts</Text>
            </Text>
          </MetricCard>

          <MetricCard
            label="Progression"
            iconBg="#F9D95C"
            icon={<AnimatedIcon source={require('../assets/images/progression.png')} style={styles.metricCartoonIcon} />}
          >
            <Text style={styles.progText}>{USER.progression}</Text>
            <Text style={styles.progStatus}>{USER.progressionStatus}</Text>
          </MetricCard>

          <MetricCard
            label="Win Rate"
            iconBg="#F9D95C"
            icon={<AnimatedIcon source={require('../assets/images/win_rate.png')} style={styles.metricCartoonIcon} />}
          >
            <Text style={styles.metricValue}>{USER.winRate}%</Text>
            <Text style={styles.accuracy}>Accuracy</Text>
          </MetricCard>
        </View>

        {/* Trophy vault */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Trophy Vault</Text>
          <Text style={styles.mastered}>
            {masteredCount} of {TROPHIES.length} Mastered
          </Text>
        </View>

        <View style={{ gap: 16 }}>
          {TROPHIES.map((t) => (
            <View key={t.title} style={styles.trophyCard}>
              <View style={[styles.trophyIcon, { backgroundColor: t.tint }]}>
                <AnimatedIcon
                  source={t.image}
                  style={[styles.trophyCartoonIcon, !t.unlocked && styles.lockedTrophyIcon]}
                  duration={1600}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 16 }}>
                <Text style={[styles.trophyTitle, !t.unlocked && { color: COLORS.muted }]}>
                  {t.title}
                </Text>
                <Text style={styles.trophyDesc}>{t.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Settings */}
        <View style={styles.settingsCard}>
          <Text style={styles.settingsTitle}>Game Settings</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <AnimatedIcon source={require('../assets/images/sound_effects.png')} style={styles.settingCartoonIcon} />
            </View>
            <View style={styles.settingText}>
              <Text style={styles.settingName}>Sound Effects</Text>
              <Text style={styles.settingDesc}>Game clicks and puzzle sounds</Text>
            </View>
            <Switch
              value={soundOn}
              onValueChange={setSoundOn}
              trackColor={{ false: '#E4D9A0', true: COLORS.yellow }}
              thumbColor={COLORS.white}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <AnimatedIcon source={require('../assets/images/background_music.png')} style={styles.settingCartoonIcon} />
            </View>
            <View style={styles.settingText}>
              <Text style={styles.settingName}>Background Music</Text>
              <Text style={styles.settingDesc}>Music while playing the game</Text>
            </View>
            <Switch
              value={musicOn}
              onValueChange={setMusicOn}
              trackColor={{ false: '#E4D9A0', true: COLORS.yellow }}
              thumbColor={COLORS.white}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <AnimatedIcon source={require('../assets/images/vibration.png')} style={styles.settingCartoonIcon} />
            </View>
            <View style={styles.settingText}>
              <Text style={styles.settingName}>Vibration</Text>
              <Text style={styles.settingDesc}>Feedback for answers and button taps</Text>
            </View>
            <Switch
              value={vibrationOn}
              onValueChange={setVibrationOn}
              trackColor={{ false: '#E4D9A0', true: COLORS.yellow }}
              thumbColor={COLORS.white}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <AnimatedIcon source={require('../assets/images/high_contrast.png')} style={styles.settingCartoonIcon} />
            </View>
            <View style={styles.settingText}>
              <Text style={styles.settingName}>High Contrast Numbers</Text>
              <Text style={styles.settingDesc}>Make puzzle numbers easier to see</Text>
            </View>
            <Switch
              value={contrastOn}
              onValueChange={setContrastOn}
              trackColor={{ false: '#E4D9A0', true: COLORS.yellow }}
              thumbColor={COLORS.white}
            />
          </View>
        </View>

        {/* Log out */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
          <Image source={require('../assets/images/logout.png')} style={styles.logoutCartoonIcon} resizeMode="contain" />
          <Text style={styles.logoutText}>Log Out of Mindora</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* BOTTOM NAVIGATION - same design as GameResult */}
      <View style={[styles.bottomNav, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        {NAV.map((item) => (
          <TouchableOpacity
            key={item.tab}
            style={styles.navItem}
            onPress={() => handleTabPress(item.tab)}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.navIconBox,
                item.tab === NavigationTab.PROFILE && styles.navItemActive,
              ]}
            >
              <Image source={item.image} style={styles.navImage} resizeMode="contain" />
              <Text style={styles.navLabel}>{item.label}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Edit profile popup */}
      <Modal
        visible={editVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEditVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.editCard}>
            <Text style={styles.editTitle}>Edit Profile</Text>
            <Text style={styles.inputLabel}>Name</Text>
            <TextInput
              value={editName}
              onChangeText={setEditName}
              placeholder="Enter your name"
              style={styles.editInput}
              autoCapitalize="words"
            />
            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              value={editEmail}
              onChangeText={setEditEmail}
              placeholder="Enter your email"
              style={styles.editInput}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <View style={styles.editActions}>
              <TouchableOpacity
                style={[styles.editButton, styles.cancelButton]}
                onPress={() => setEditVisible(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.editButton, styles.saveButton]}
                onPress={saveProfile}
              >
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ImageBackground>
  );
}

const shadow = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.2,
  shadowRadius: 5,
  elevation: 4,
} as const;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFF4C2' },

  /* HEADER - matching GameResult */
  header: {
    height: 65,
    backgroundColor: COLORS.bar,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  backButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'flex-end',
    marginRight: 10,
  },
  logo: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.ink,
  },
  headerSubtitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.teal,
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#806500',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
    marginRight: 8,
  },
  headerAvatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
  },

  scroll: { paddingHorizontal: 18, paddingTop: 20, paddingBottom: 32 },

  /* profile card */
  profileCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.cardBorder,
    paddingVertical: 18,
    paddingHorizontal: 18,
    ...shadow,
  },
  profileTopRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarContainer: {
    width: 82,
    height: 82,
    position: 'relative',
    flexShrink: 0,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 3,
    borderColor: COLORS.yellow,
  },
  changeAvatarButton: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 29,
    height: 29,
    borderRadius: 15,
    backgroundColor: COLORS.teal,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  profileInfo: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  nameAndEditRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  editProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: COLORS.yellow,
    borderWidth: 1.5,
    borderColor: '#E5A900',
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 9,
    flexShrink: 0,
  },
  editProfileButtonText: {
    color: COLORS.ink,
    fontSize: 12,
    fontWeight: '800',
  },
  editGamepadIcon: {
    width: 22,
    height: 22,
  },
  avatarFallback: {
    backgroundColor: '#F3D98A',
    borderWidth: 1,
    borderColor: '#D9B94E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: { fontSize: 34, fontWeight: '800', color: COLORS.brown },
  name: { fontSize: 22, fontWeight: '900', color: COLORS.ink },
  email: {
    fontSize: 14,
    color: COLORS.ink,
    marginTop: 5,
    flexShrink: 1,
  },
  levelChip: {
    alignSelf: 'flex-start',
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: COLORS.levelChip,
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 12,
    maxWidth: '100%',
  },
  levelStarIcon: {
    width: 25,
    height: 25,
    flexShrink: 0,
  },
  levelChipText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.brown,
    flexShrink: 1,
  },
  levelDot: {
    color: COLORS.brown,
    fontWeight: '900',
  },

  /* section headers */
  sectionHead: {
    marginTop: 34,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: COLORS.ink },
  rankLink: { fontSize: 15, fontWeight: '600', color: COLORS.teal },
  mastered: { fontSize: 15, fontWeight: '700', color: COLORS.brown },

  /* metrics */
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 20,
  },
  metricCard: {
    width: '48%',
    minHeight: 84,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1.5,
    borderColor: COLORS.cardBorder,
    borderRadius: 14,
    padding: 12,
  },
  metricTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  metricLabel: { fontSize: 14, fontWeight: '700', color: COLORS.brown },
  metricIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricCartoonIcon: { width: 40, height: 40 },
  inlineCartoonIcon: { width: 28, height: 28 },
  trophyCartoonIcon: { width: 58, height: 58 },
  lockedTrophyIcon: { opacity: 0.55 },
  settingCartoonIcon: { width: 42, height: 42 },
  logoutCartoonIcon: { width: 34, height: 34 },
  metricValue: { marginTop: 2, fontSize: 27, fontWeight: '800', color: COLORS.ink },
  metricUnit: { fontSize: 15, fontWeight: '700', color: COLORS.teal },
  progText: { marginTop: 8, fontSize: 20, fontWeight: '700', color: COLORS.ink },
  progStatus: { marginTop: 4, fontSize: 15, fontWeight: '700', color: COLORS.teal },
  accuracy: { fontSize: 15,fontWeight: '700', color: COLORS.teal },

  /* trophies */
  trophyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderWidth: 1.5,
    borderColor: COLORS.cardBorder,
    borderRadius: 14,
    paddingVertical: 20,
    paddingHorizontal: 28,
  },
  trophyIcon: {
    width: 66,
    height: 66,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trophyTitle: { fontSize: 20, fontWeight: '700', color: COLORS.ink },
  trophyDesc: { marginTop: 2, fontSize: 16, lineHeight: 22, color: COLORS.brown },

  /* settings */
  settingsCard: {
    marginTop: 28,
    backgroundColor: COLORS.cardBg,
    borderWidth: 1.5,
    borderColor: COLORS.cardBorder,
    borderRadius: 14,
    padding: 12,
  },
  settingsTitle: { fontSize: 20, fontWeight: '700', color: COLORS.ink },
  settingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingText: { flex: 1, marginLeft: 16 },
  settingName: { fontSize: 18, fontWeight: '700', color: COLORS.ink },
  settingDesc: { fontSize: 16, color: COLORS.brown },

  /* logout */
  logoutBtn: {
    alignSelf: 'center',
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 22,
    width: '76%',
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.logoutBg,
    ...shadow,
  },
  logoutText: { fontSize: 20, fontWeight: '600', color: COLORS.logoutText },

  /* BOTTOM NAVIGATION - matching GameResult */
  bottomNav: {
    minHeight: 78,
    backgroundColor: '#FFE99B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
    paddingTop: 4,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIconBox: {
    width: '83%',
    height: 69,
    borderRadius: 15,
    backgroundColor: '#F4D76E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navItemActive: {
    backgroundColor: '#EBCB4A',
  },
  navImage: {
    width: 50,
    height: 50,
    marginBottom: 2,
  },
  navLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: '#62552D',
  },

  /* edit profile popup */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  editCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 22,
    ...shadow,
  },
  editTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.ink,
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.brown,
    marginBottom: 6,
  },
  editInput: {
    borderWidth: 1,
    borderColor: '#D8CC91',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
    color: COLORS.ink,
    marginBottom: 14,
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  editButton: {
    minWidth: 92,
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: { backgroundColor: '#F0EBDD' },
  saveButton: { backgroundColor: COLORS.yellow },
  cancelText: { color: COLORS.brown, fontWeight: '700' },
  saveText: { color: COLORS.ink, fontWeight: '800' },
});
