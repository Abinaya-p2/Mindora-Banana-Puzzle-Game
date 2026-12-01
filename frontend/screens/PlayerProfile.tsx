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
  Alert,
  ImageSourcePropType,
  Modal,
  TextInput,
  KeyboardAvoidingView,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import {
  getProfileImageUrl,
  getGameProgressDashboard,
  getGameStatistics,
  type GameProgress,
  type GameStatistics,
} from '../services/api';

import { NavigationTab } from '../navigation/navigation';
import { useAuth } from '../context/AuthContext';

type Props = {
  navigation?: any;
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

type ProfileUser = {
  name: string;
  email: string;
  avatar: ImageSourcePropType | null;
};

const NAV = [
  { tab: NavigationTab.HOME, label: 'Home', image: require('../assets/images/nav_home.png') },
  { tab: NavigationTab.RANKS, label: 'Ranks', image: require('../assets/images/nav_ranks.png') },
  { tab: NavigationTab.HISTORY, label: 'History', image: require('../assets/images/nav_history.png') },
  { tab: NavigationTab.PROFILE, label: 'Profile', image: require('../assets/images/nav_profile.png') },
] as const;

// ======================================
// ANIMATED DECORATIVE ICON
// ======================================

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

// ======================================
// METRIC CARD
// ======================================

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
      <View style={[styles.metricIcon, { backgroundColor: iconBg }]}>
        {icon}
      </View>
    </View>
    {children}
  </View>
);

// ======================================
// PROFILE SCREEN
// ======================================

export default function ProfileScreen({ navigation }: Props) {
  const {
    user: authUser,
    refreshUser,
    updateProfile,
    updateProfileImage,
    logout,
  } = useAuth();

  const [user, setUser] = useState<ProfileUser>({
    name: 'Player',
    email: '',
    avatar: null,
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');

  const [progress, setProgress] = useState<GameProgress[]>([]);
  const [progressLoading, setProgressLoading] = useState(true);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [playerTitle, setPlayerTitle] = useState('Beginner');

  const [gameStats, setGameStats] = useState<GameStatistics>({
    total_score: 0,
    personal_best: 0,
    games_played: 0,
    games_won: 0,
    win_rate: 0,
  });

  const [statsLoading, setStatsLoading] = useState(true);

  const insets = useSafeAreaInsets();
  const avatarScale = useRef(new Animated.Value(0.75)).current;

  // ======================================
  // SYNC WITH AUTH CONTEXT
  // ======================================

  useEffect(() => {
    if (!authUser) {
      setUser({
        name: 'Player',
        email: '',
        avatar: null,
      });
      return;
    }

    const remoteAvatar = getProfileImageUrl(authUser.profile_image);

    setUser({
      name: authUser.username || 'Player',
      email: authUser.email || '',
      avatar: remoteAvatar ? { uri: remoteAvatar } : null,
    });

    setEditName(authUser.username || '');
    setEditEmail(authUser.email || '');
  }, [authUser]);

  // ======================================
  // PROGRESSION
  // ======================================

  const completedLevels = progress.filter(
    (item) => item.is_completed
  ).length;

  const unlockedLevels = progress.filter(
    (item) => item.is_unlocked
  ).length;

  const totalLevels = progress.length;

  const progressionText = `${completedLevels} / ${totalLevels} Levels`;
  const progressionStatus = `${unlockedLevels} Unlocked`;

  // ======================================
  // AVATAR ANIMATION
  // ======================================

  useEffect(() => {
    Animated.spring(avatarScale, {
      toValue: 1,
      friction: 5,
      tension: 65,
      useNativeDriver: true,
    }).start();
  }, [avatarScale]);

  // ======================================
  // LOAD PROFILE AND GAME DATA
  // ======================================

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadProgress = async () => {
        try {
          const data = await getGameProgressDashboard();

          if (isActive) {
            setProgress(
              Array.isArray(data.progress) ? data.progress : []
            );

            setCurrentLevel(Number(data.current_level) || 1);
            setPlayerTitle(data.player_title || 'Beginner');
          }
        } catch (error) {
          console.log('Unable to load game progress:', error);

          if (isActive) {
            setProgress([]);
            setCurrentLevel(1);
            setPlayerTitle('Beginner');
          }
        } finally {
          if (isActive) {
            setProgressLoading(false);
          }
        }
      };

      const loadGameStatistics = async () => {
        try {
          const data = await getGameStatistics();

          if (isActive) {
            setGameStats({
              total_score: Number(data.total_score) || 0,
              personal_best: Number(data.personal_best) || 0,
              games_played: Number(data.games_played) || 0,
              games_won: Number(data.games_won) || 0,
              win_rate: Number(data.win_rate) || 0,
            });
          }
        } catch (error) {
          console.log('Unable to load game statistics:', error);

          if (isActive) {
            setGameStats({
              total_score: 0,
              personal_best: 0,
              games_played: 0,
              games_won: 0,
              win_rate: 0,
            });
          }
        } finally {
          if (isActive) {
            setStatsLoading(false);
          }
        }
      };

      setProgressLoading(true);
      setStatsLoading(true);

      refreshUser().catch((error) => {
        console.log('Unable to refresh current profile:', error);
      });

      loadProgress();
      loadGameStatistics();

      return () => {
        isActive = false;
      };
    }, [refreshUser])
  );

  // ======================================
  // CHANGE PROFILE AVATAR
  // ======================================

  const changeAvatar = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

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

      if (result.canceled || result.assets.length === 0) {
        return;
      }

      const selectedImage = result.assets[0];

      if (!selectedImage.uri) {
        Alert.alert('Error', 'Unable to read the selected image.');
        return;
      }

      setSavingAvatar(true);

      console.log('Selected profile image:', {
        uri: selectedImage.uri,
        fileName: selectedImage.fileName,
        mimeType: selectedImage.mimeType,
      });

      // Send the actual selected image details to AuthContext.
      await updateProfileImage({
        uri: selectedImage.uri,
        fileName: selectedImage.fileName,
        mimeType: selectedImage.mimeType,
      });

      Alert.alert(
        'Profile Updated',
        'Your profile picture has been updated successfully.'
      );
    } catch (error: any) {
      console.error('Profile image upload failed:', error);

      Alert.alert(
        'Upload Failed',
        error?.message ||
          'Unable to upload your profile picture. Please try again.'
      );
    } finally {
      setSavingAvatar(false);
    }
  };

  // ======================================
  // OPEN EDIT PROFILE
  // ======================================

  const openEditProfile = () => {
    setEditName(user.name);
    setEditEmail(user.email);
    setEditVisible(true);
  };

  // ======================================
  // SAVE PROFILE DETAILS
  // ======================================

  const saveProfile = async () => {
    const cleanName = editName.trim();
    const cleanEmail = editEmail.trim().toLowerCase();

    if (!cleanName || !cleanEmail) {
      Alert.alert(
        'Missing details',
        'Please enter both your name and email.'
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      Alert.alert(
        'Invalid Email',
        'Please enter a valid email address.'
      );
      return;
    }

    try {
      setSavingProfile(true);

      await updateProfile(cleanName, cleanEmail);

      setEditVisible(false);

      Alert.alert(
        'Profile Updated',
        'Your profile details have been updated successfully.'
      );
    } catch (error: any) {
      Alert.alert(
        'Update Failed',
        error?.message ||
          'Unable to update your profile. Please try again.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // ======================================
  // BOTTOM NAVIGATION
  // ======================================

  const handleTabPress = (tab: NavigationTab) => {
    switch (tab) {
      case NavigationTab.HOME:
        navigation?.navigate?.('Dashboard');
        break;

      case NavigationTab.RANKS:
        navigation?.navigate?.('Leaderboard');
        break;

      case NavigationTab.HISTORY:
        navigation?.navigate?.('History');
        break;

      case NavigationTab.PROFILE:
        navigation?.navigate?.('Profile');
        break;

      default:
        break;
    }
  };

  // ======================================
  // LOGOUT
  // ======================================

  const handleLogout = () => {
    Alert.alert(
      'Log out?',
      'You will need to sign in again to continue your streak.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();

              navigation?.reset?.({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            } catch (error) {
              Alert.alert(
                'Logout Failed',
                'Please try again.'
              );
            }
          },
        },
      ]
    );
  };

  // ======================================
  // UI
  // ======================================

  return (
    <ImageBackground
      source={require('../assets/images/puzzle_yellow_background_3.png')}
      style={styles.root}
      resizeMode="cover"
    >
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.bar}
      />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack?.()}
          activeOpacity={0.8}
        >
          <Ionicons
            name="chevron-back"
            size={29}
            color={COLORS.ink}
          />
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
          {user.avatar ? (
            <Image
              source={user.avatar}
              style={styles.headerAvatarImage}
              resizeMode="cover"
              onError={() => {
                console.log('Header profile image failed to load');
                setUser((current) => ({
                  ...current,
                  avatar: null,
                }));
              }}
            />
          ) : (
            <Ionicons
              name="person-circle"
              size={46}
              color="#8A8A8A"
            />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* PROFILE CARD */}
        <LinearGradient
          colors={['#FFF9E8', '#FFFDF7']}
          style={styles.profileCard}
        >
          <View style={styles.profileTopRow}>
            <View style={styles.avatarContainer}>
              <Animated.View
                style={{ transform: [{ scale: avatarScale }] }}
              >
                {user.avatar ? (
                  <Image
                    source={user.avatar}
                    style={styles.avatar}
                    resizeMode="cover"
                    onError={() => {
                      console.log('Main profile image failed to load');
                      setUser((current) => ({
                        ...current,
                        avatar: null,
                      }));
                    }}
                  />
                ) : (
                  <View
                    style={[
                      styles.avatar,
                      styles.avatarFallback,
                    ]}
                  >
                    <Ionicons
                      name="person"
                      size={42}
                      color={COLORS.brown}
                    />
                  </View>
                )}
              </Animated.View>

              <TouchableOpacity
                style={styles.changeAvatarButton}
                onPress={changeAvatar}
                disabled={savingAvatar}
                activeOpacity={0.85}
                accessibilityLabel="Change profile picture"
              >
                <Ionicons
                  name={savingAvatar ? 'hourglass' : 'add'}
                  size={20}
                  color={COLORS.white}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.profileInfo}>
              <View style={styles.nameAndEditRow}>
                <Text style={styles.name} numberOfLines={1}>
                  {user.name}
                </Text>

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

                  <Text style={styles.editProfileButtonText}>
                    Edit
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.email} numberOfLines={1}>
                {user.email}
              </Text>

              <View style={styles.levelChip}>
                <AnimatedIcon
                  source={require('../assets/images/star_badge.png')}
                  style={styles.levelStarIcon}
                  duration={1500}
                />

                <Text style={styles.levelChipText}>
                  Level {currentLevel}{' '}
                  <Text style={styles.levelDot}>•</Text>{' '}
                  {playerTitle}
                </Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* CAREER METRICS */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>
            Career Metrics
          </Text>
        </View>

        <View style={styles.metricsGrid}>
          {/* TOTAL SCORE */}
          <MetricCard
            label="Total Score"
            iconBg="#F9D95C"
            icon={
              <AnimatedIcon
                source={require('../assets/images/trophy.png')}
                style={styles.metricCartoonIcon}
              />
            }
          >
            <Text style={styles.metricValue}>
              {statsLoading ? '...' : gameStats.total_score}
              <Text style={styles.metricUnit}> pts</Text>
            </Text>
          </MetricCard>

          {/* PERSONAL BEST */}
          <MetricCard
            label="Personal Best"
            iconBg="#33BFFF"
            icon={
              <AnimatedIcon
                source={require('../assets/images/personal_best.png')}
                style={styles.metricCartoonIcon}
              />
            }
          >
            <Text style={styles.metricValue}>
              {statsLoading ? '...' : gameStats.personal_best}
              <Text style={styles.metricUnit}> pts</Text>
            </Text>
          </MetricCard>

          {/* PROGRESSION */}
          <MetricCard
            label="Progression"
            iconBg="#F9D95C"
            icon={
              <AnimatedIcon
                source={require('../assets/images/progression.png')}
                style={styles.metricCartoonIcon}
              />
            }
          >
            <Text style={styles.progText}>
              {progressLoading ? 'Loading...' : progressionText}
            </Text>

            <Text style={styles.progStatus}>
              {progressLoading ? '' : progressionStatus}
            </Text>
          </MetricCard>

          {/* WIN RATE */}
          <MetricCard
            label="Win Rate"
            iconBg="#F9D95C"
            icon={
              <AnimatedIcon
                source={require('../assets/images/win_rate.png')}
                style={styles.metricCartoonIcon}
              />
            }
          >
            <Text style={styles.metricValue}>
              {statsLoading ? '...' : `${gameStats.win_rate}%`}
            </Text>

            <Text style={styles.accuracy}>
              {statsLoading
                ? 'Loading...'
                : `${gameStats.games_won}/${gameStats.games_played} Games Won`}
            </Text>
          </MetricCard>
        </View>

        {/* LOG OUT */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Image
            source={require('../assets/images/logout.png')}
            style={styles.logoutCartoonIcon}
            resizeMode="contain"
          />

          <Text style={styles.logoutText}>
            Log Out of Mindora
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View
        style={[
          styles.bottomNav,
          { paddingBottom: Math.max(insets.bottom, 8) },
        ]}
      >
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
                item.tab === NavigationTab.PROFILE &&
                  styles.navItemActive,
              ]}
            >
              <Image
                source={item.image}
                style={styles.navImage}
                resizeMode="contain"
              />

              <Text style={styles.navLabel}>
                {item.label}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* EDIT PROFILE POPUP */}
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
            <Text style={styles.editTitle}>
              Edit Profile
            </Text>

            <Text style={styles.inputLabel}>
              Name
            </Text>

            <TextInput
              value={editName}
              onChangeText={setEditName}
              placeholder="Enter your name"
              style={styles.editInput}
              autoCapitalize="words"
            />

            <Text style={styles.inputLabel}>
              Email
            </Text>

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
                <Text style={styles.cancelText}>
                  Cancel
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.editButton,
                  styles.saveButton,
                  savingProfile && { opacity: 0.6 },
                ]}
                onPress={saveProfile}
                disabled={savingProfile}
              >
                <Text style={styles.saveText}>
                  {savingProfile ? 'Saving...' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ImageBackground>
  );
}

// ======================================
// SHADOW
// ======================================

const shadow = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 3 },
  shadowOpacity: 0.2,
  shadowRadius: 5,
  elevation: 4,
} as const;

// ======================================
// STYLES
// ======================================

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFF4C2',
  },

  // HEADER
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

  scroll: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 32,
  },

  // PROFILE CARD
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

  avatarLetter: {
    fontSize: 34,
    fontWeight: '800',
    color: COLORS.brown,
  },

  name: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.ink,
  },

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

  // SECTION HEADERS
  sectionHead: {
    marginTop: 34,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 2,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.ink,
  },

  rankLink: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.teal,
  },

  mastered: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.brown,
  },

  // METRICS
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

  metricTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  metricLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.brown,
  },

  metricIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  metricCartoonIcon: {
    width: 40,
    height: 40,
  },

  inlineCartoonIcon: {
    width: 28,
    height: 28,
  },

  trophyCartoonIcon: {
    width: 58,
    height: 58,
  },

  settingCartoonIcon: {
    width: 42,
    height: 42,
  },

  logoutCartoonIcon: {
    width: 34,
    height: 34,
  },

  metricValue: {
    marginTop: 2,
    fontSize: 27,
    fontWeight: '800',
    color: COLORS.ink,
  },

  metricUnit: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.teal,
  },

  progText: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.ink,
  },

  progStatus: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.teal,
  },

  accuracy: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.teal,
  },

  // LOGOUT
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

  logoutText: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.logoutText,
  },

  // BOTTOM NAVIGATION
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

  // EDIT PROFILE POPUP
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

  cancelButton: {
    backgroundColor: '#F0EBDD',
  },

  saveButton: {
    backgroundColor: COLORS.yellow,
  },

  cancelText: {
    color: COLORS.brown,
    fontWeight: '700',
  },

  saveText: {
    color: COLORS.ink,
    fontWeight: '800',
  },
});