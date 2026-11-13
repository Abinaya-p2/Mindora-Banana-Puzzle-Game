
import React, { useCallback, useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Image,
  ImageBackground,
  ImageSourcePropType,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import {
  AppScreen,
  NavigationTab,
} from '../navigation/navigation';

import NavItem from '../components/NavItem';
import { COLORS } from '../styles/commonStyles';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import {
  apiRequest,
  getToken,
  getProfileImageUrl,
  removeToken,
} from '../services/api';


// ==========================================
// TYPES
// ==========================================

type Props = {
  navigation?: any;
};

type ApiPlayer = {
  rank: number;
  user_id: number;
  username: string;
  profile_image?: string | null;
  total_score: number;
};

type LeaderboardResponse = {
  success: boolean;
  total_users: number;
  leaderboard: ApiPlayer[];
};

type MyRankResponse = {
  success: boolean;
  my_rank: ApiPlayer | null;
};

type CurrentUserResponse = {
  user_id: number;
  username: string;
  email?: string;
  profile_image?: string | null;
};


// ==========================================
// BOTTOM NAVIGATION
// ==========================================

const NAV = [
  {
    tab: NavigationTab.HOME,
    route: AppScreen.DASHBOARD,
    label: 'Home',
    image: require('../assets/images/nav_home.png'),
  },
  {
    tab: NavigationTab.RANKS,
    route: AppScreen.LEADERBOARD,
    label: 'Ranks',
    image: require('../assets/images/nav_ranks.png'),
  },
  {
    tab: NavigationTab.HISTORY,
    route: AppScreen.GAME_RESULT,
    label: 'History',
    image: require('../assets/images/nav_history.png'),
  },
  {
    tab: NavigationTab.PROFILE,
    route: AppScreen.PROFILE,
    label: 'Profile',
    image: require('../assets/images/nav_profile.png'),
  },
];


// ==========================================
// AVATAR COMPONENT
// ==========================================

const Avatar = ({
  player,
  size,
}: {
  player: {
    name: string;
    avatar?: ImageSourcePropType;
  };
  size: number;
}) => {
  return player.avatar ? (
    <Image
      source={player.avatar}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1,
        borderColor: '#000000',
      }}
      resizeMode="cover"
    />
  ) : (
    <View
      style={[
        styles.avatarFallback,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      <Text
        style={{
          fontSize: size * 0.42,
          fontWeight: '800',
          color: COLORS.brown,
        }}
      >
        {player.name.charAt(0).toUpperCase()}
      </Text>
    </View>
  );
};


// ==========================================
// RANK BADGES
// ==========================================

const RANK_IMAGES: Record<number, ImageSourcePropType> = {
  1: require('../assets/images/rank_1.png'),
  2: require('../assets/images/rank_2.png'),
  3: require('../assets/images/rank_3.png'),
  4: require('../assets/images/rank_4.png'),
  5: require('../assets/images/rank_5.png'),
  6: require('../assets/images/rank_6.png'),
};

const RankBadge = ({ rank }: { rank: number }) => (
  <View style={styles.rankBox}>
    <Image
      source={RANK_IMAGES[rank] ?? RANK_IMAGES[6]}
      style={styles.rankImage}
      resizeMode="contain"
    />
  </View>
);


// ==========================================
// MAIN LEADERBOARD SCREEN
// ==========================================

export default function LeaderboardScreen({
  navigation,
}: Props) {

  const [players, setPlayers] = useState<ApiPlayer[]>([]);
  const [myRank, setMyRank] = useState<ApiPlayer | null>(null);

  const [totalUsers, setTotalUsers] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [profileImage, setProfileImage] = useState<string | null>(null);

  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [currentUsername, setCurrentUsername] = useState('You');

  const insets = useSafeAreaInsets();


  // ==========================================
  // LOAD LEADERBOARD DATA
  // ==========================================

  const loadScreenData = useCallback(
    async (showLoader: boolean = true) => {

      if (showLoader) {
        setLoading(true);
      }

      setError(null);

      try {

        // Get authentication token
        const token = await getToken();

        if (!token) {

          setPlayers([]);
          setMyRank(null);
          setTotalUsers(0);
          setProfileImage(null);
          setCurrentUserId(null);

          setError('Please login to view the leaderboard.');

          return;
        }


        // Fetch all three APIs simultaneously
        const [
          leaderboardResult,
          myRankResult,
          profileResult,
        ] = await Promise.allSettled([

          apiRequest<LeaderboardResponse>(
            '/api/leaderboard/',
            'GET',
            undefined,
            token
          ),

          apiRequest<MyRankResponse>(
            '/api/leaderboard/me',
            'GET',
            undefined,
            token
          ),

          apiRequest<CurrentUserResponse>(
            '/api/auth/me',
            'GET',
            undefined,
            token
          ),

        ]);


        // ======================================
        // LEADERBOARD RESPONSE
        // ======================================

        if (leaderboardResult.status === 'rejected') {
          throw leaderboardResult.reason;
        }

        const leaderboardResponse = leaderboardResult.value;

        if (!leaderboardResponse?.success) {
          throw new Error('Unable to load leaderboard data.');
        }

        const list = leaderboardResponse.leaderboard ?? [];

        setPlayers(list);

        setTotalUsers(
          leaderboardResponse.total_users ?? list.length
        );


        // ======================================
        // MY RANK RESPONSE
        // ======================================

        if (myRankResult.status === 'fulfilled') {

          const rankData = myRankResult.value?.my_rank ?? null;

          setMyRank(rankData);

          if (rankData?.user_id) {
            setCurrentUserId(rankData.user_id);
          }

        } else {
          setMyRank(null);
        }


        // ======================================
        // PROFILE RESPONSE
        // ======================================

        if (profileResult.status === 'fulfilled') {

          const profile = profileResult.value;

          if (profile?.user_id) {
            setCurrentUserId(profile.user_id);
          }

          if (profile?.username) {
            setCurrentUsername(profile.username);
          }

          const imageUrl = profile?.profile_image
            ? getProfileImageUrl(profile.profile_image)
            : null;

          setProfileImage(imageUrl);

        } else {

          setProfileImage(null);
        }

      } catch (err: unknown) {

        const message =
          err instanceof Error
            ? err.message
            : 'Something went wrong while loading the leaderboard.';

        setError(message);

      } finally {

        setLoading(false);
        setRefreshing(false);

      }

    },
    []
  );


  // ==========================================
  // REFRESH WHEN SCREEN OPENS
  // ==========================================

  useFocusEffect(
    useCallback(() => {

      loadScreenData(true);

    }, [loadScreenData])
  );


  // ==========================================
  // PULL TO REFRESH
  // ==========================================

  const handleRefresh = () => {

    setRefreshing(true);

    loadScreenData(false);

  };


  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {

    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',

          onPress: async () => {

            try {

              await removeToken();

              setProfileImage(null);

              navigation?.reset?.({
                index: 0,
                routes: [
                  {
                    name: AppScreen.LOGIN,
                  },
                ],
              });

            } catch {

              Alert.alert(
                'Logout Failed',
                'Unable to clear the login session.'
              );

            }

          },
        },
      ]
    );

  };


  // ==========================================
  // CURRENT USER DETAILS
  // ==========================================

  const myPlayer =
    players.find(
      player => player.user_id === currentUserId
    ) ?? myRank;

  const displayName =
    myPlayer?.username ?? currentUsername;

  const displayImage =
    profileImage
      ? profileImage
      : myPlayer?.profile_image
        ? getProfileImageUrl(myPlayer.profile_image)
        : null;


  const topPercentage =
    myPlayer && totalUsers > 0
      ? Math.max(
          1,
          Math.ceil((myPlayer.rank / totalUsers) * 100)
        )
      : null;


  // ==========================================
  // RENDER SCREEN
  // ==========================================

  return (

    <ImageBackground
      source={require('../assets/images/puzzle_yellow_background_4.png')}
      style={styles.root}
      imageStyle={styles.backgroundImage}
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
          accessibilityLabel="Go back"
        >

          <Ionicons
            name="arrow-back"
            size={29}
            color={COLORS.ink}
          />

        </TouchableOpacity>


        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
          accessibilityLabel="Log out"
        >

          <Image
            source={require('../assets/images/icon_logout.png')}
            style={styles.logoutIcon}
            resizeMode="contain"
          />

        </TouchableOpacity>

      </View>


      {/* LEADERBOARD CONTENT */}

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        }
      >

        <Text style={styles.title}>
          Leaderboard 🏆
        </Text>


        {/* LOADING */}

        {loading ? (

          <View style={styles.stateContainer}>

            <ActivityIndicator
              size="large"
              color={COLORS.brown}
            />

            <Text style={styles.stateText}>
              Loading leaderboard...
            </Text>

          </View>

        ) : error ? (

          /* ERROR */

          <View style={styles.stateContainer}>

            <Ionicons
              name="cloud-offline-outline"
              size={38}
              color={COLORS.brown}
            />

            <Text style={styles.stateTitle}>
              Could not load leaderboard
            </Text>

            <Text style={styles.stateText}>
              {error}
            </Text>

            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => loadScreenData(true)}
            >

              <Text style={styles.retryButtonText}>
                Try Again
              </Text>

            </TouchableOpacity>

          </View>

        ) : (

          <>

            {/* ==================================
                YOUR RANK CARD
            ================================== */}

            <LinearGradient
              colors={['#FFE680', '#FFD23F', '#FDC12E']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.meCard}
            >

              <View style={styles.leaf} />


              <View style={styles.meTop}>

                <View style={styles.rankPill}>

                  <Ionicons
                    name="flag-outline"
                    size={15}
                    color="#FFE680"
                  />

                  <Text style={styles.rankPillText}>
                    {myPlayer
                      ? `Your Rank: #${myPlayer.rank} of ${totalUsers}`
                      : 'Your Rank: Not ranked yet'}
                  </Text>

                </View>


                {topPercentage !== null && (

                  <View style={styles.topPill}>

                    <Text style={styles.topPillText}>
                      Top {topPercentage}%
                    </Text>

                  </View>

                )}

              </View>


              <View style={styles.meBody}>

                {/* YOUR PROFILE IMAGE */}

                <View>

                  <Avatar
                    player={{
                      name: displayName,
                      ...(displayImage
                        ? {
                            avatar: {
                              uri: displayImage,
                            },
                          }
                        : {}),
                    }}
                    size={70}
                  />

                  <View style={styles.levelBadge}>

                    <Ionicons
                      name="person"
                      size={11}
                      color="#fff"
                    />

                  </View>

                </View>


                {/* YOUR NAME */}

                <View style={styles.meInfo}>

                  <View style={styles.meNameRow}>

                    <Text
                      style={styles.meName}
                      numberOfLines={1}
                    >
                      {displayName}
                    </Text>

                    <View style={styles.youChip}>

                      <Text style={styles.youChipText}>
                        You
                      </Text>

                    </View>

                  </View>

                  <Text style={styles.meTitle}>
                    All-time standing
                  </Text>

                </View>


                {/* YOUR SCORE */}

                <View style={styles.stats}>

                  <View style={styles.stat}>

                    <Text style={styles.statNum}>
                      {myPlayer?.total_score ?? 0}
                    </Text>

                    <Text style={styles.statLabel}>
                      points
                    </Text>

                  </View>

                  <View style={styles.statDivider} />

                  <View style={styles.stat}>

                    <Text style={styles.statNum}>
                      {myPlayer?.rank ?? '—'}
                    </Text>

                    <Text style={styles.statLabel}>
                      rank
                    </Text>

                  </View>

                </View>

              </View>

            </LinearGradient>


            {/* ==================================
                PLAYER RANKING LIST
            ================================== */}

            <View style={styles.list}>

              {players.length === 0 ? (

                <View style={styles.emptyContainer}>

                  <Ionicons
                    name="trophy-outline"
                    size={36}
                    color={COLORS.brown}
                  />

                  <Text style={styles.stateTitle}>
                    No players yet
                  </Text>

                  <Text style={styles.stateText}>
                    Complete a level and earn points to appear here.
                  </Text>

                </View>

              ) : (

                players.map((player) => {

                  const isMe =
                    player.user_id === currentUserId;

                  const tag =
                    player.rank === 1
                      ? 'Champion'
                      : player.rank === 2
                        ? 'Runner-up'
                        : player.rank === 3
                          ? '3rd Place'
                          : 'Player';


                  // ==================================
                  // EACH PLAYER PROFILE IMAGE
                  // ==================================

                  const playerImage =
                    player.profile_image
                      ? getProfileImageUrl(player.profile_image)
                      : null;


                  return (

                    <View
                      key={player.user_id}
                      style={[
                        styles.row,
                        isMe && styles.rowMe,
                      ]}
                    >

                      {/* RANK BADGE */}

                      <RankBadge rank={player.rank} />


                      {/* PLAYER PROFILE IMAGE */}

                      <Avatar
                        player={{
                          name: player.username,
                          ...(playerImage
                            ? {
                                avatar: {
                                  uri: playerImage,
                                },
                              }
                            : {}),
                        }}
                        size={67}
                      />


                      {/* PLAYER NAME */}

                      <View style={styles.rowName}>

                        <Text
                          style={styles.name}
                          numberOfLines={1}
                        >
                          {player.username}
                        </Text>

                        <Text
                          style={styles.sub}
                          numberOfLines={1}
                        >
                          {isMe
                            ? 'Your account'
                            : 'Mindora Player'}
                        </Text>


                        <View style={styles.playerMeta}>

                          <View style={styles.lvChip}>

                            <Text style={styles.lvChipText}>
                              {isMe ? 'YOU' : 'PLAYER'}
                            </Text>

                          </View>


                          <View style={styles.badgesRow}>

                            <Ionicons
                              name="trophy-outline"
                              size={13}
                              color={COLORS.gold}
                            />

                            <Text style={styles.badgesText}>
                              All-time
                            </Text>

                          </View>

                        </View>

                      </View>


                      {/* PLAYER SCORE */}

                      <View style={styles.rowScore}>

                        <Text style={styles.points}>
                          {player.total_score}
                        </Text>

                        <Text
                          style={[
                            styles.tag,
                            {
                              color:
                                player.rank <= 3
                                  ? COLORS.teal
                                  : COLORS.brown,
                            },
                          ]}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          minimumFontScale={0.8}
                        >
                          {tag}
                        </Text>

                      </View>

                    </View>

                  );

                })

              )}

            </View>

          </>

        )}

      </ScrollView>


      {/* ==================================
          BOTTOM NAVIGATION
      ================================== */}

      <View
        style={[
          styles.bottomNav,
          {
            height: 78 + insets.bottom,
            paddingBottom: Math.max(insets.bottom, 8),
          },
        ]}
      >

        {NAV.map((item) => (

          <NavItem
            key={item.tab}
            image={item.image}
            label={item.label}
            active={item.tab === NavigationTab.RANKS}
            onPress={() => {

              if (item.tab !== NavigationTab.RANKS) {

                navigation?.navigate?.(item.route);

              }

            }}
          />

        ))}

      </View>

    </ImageBackground>

  );

}


// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({

  root: {
    flex: 1,
    backgroundColor: '#FFE680',
  },

  backgroundImage: {
    opacity: 1,
  },


  // HEADER

  header: {
    height: 66,
    backgroundColor: COLORS.bar,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },

  backButton: {
    width: 48,
    height: 46,
    borderRadius: 25,
    backgroundColor: COLORS.yellow,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoutButton: {
    width: 75,
    height: 75,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoutIcon: {
    width: 49,
    height: 49,
  },


  // SCROLL

  scroll: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 24,
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.ink,
    marginLeft: 2,
  },


  // MY RANK CARD

  meCard: {
    marginTop: 18,
    borderRadius: 18,
    padding: 16,
    overflow: 'hidden',
    minHeight: 124,
  },

  leaf: {
    position: 'absolute',
    right: -24,
    bottom: -30,
    width: 110,
    height: 150,
    borderTopLeftRadius: 110,
    borderBottomRightRadius: 110,
    backgroundColor: '#bda156',
    transform: [{ rotate: '20deg' }],
  },

  meTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  rankPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#706953',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },

  rankPillText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#f0e7c6',
  },

  topPill: {
    backgroundColor: '#e9e0bd',
    borderRadius: 12,
    paddingVertical: 3,
    paddingHorizontal: 10,
  },

  topPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.brown,
  },

  meBody: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },

  levelBadge: {
    position: 'absolute',
    right: -4,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#57553b',
    alignItems: 'center',
    justifyContent: 'center',
  },

  meInfo: {
    flex: 1,
    marginLeft: 14,
    minWidth: 0,
  },

  meNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  meName: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.ink,
    flexShrink: 1,
  },

  youChip: {
    backgroundColor: '#C9A21A',
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },

  youChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.brown,
  },

  meTitle: {
    fontSize: 15,
    color: COLORS.brown,
  },

  stats: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  stat: {
    alignItems: 'center',
    paddingHorizontal: 6,
  },

  statNum: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.ink,
  },

  statLabel: {
    fontSize: 12,
    color: COLORS.brown,
  },

  statDivider: {
    width: 3,
    height: 32,
    backgroundColor: '#111111',
  },


  // RANKING LIST

  list: {
    marginTop: 18,
    gap: 12,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.row,
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 10,
    minHeight: 86,
  },

  rowMe: {
    backgroundColor: COLORS.rowMe,
    paddingVertical: 12,
  },

  rankBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },

  rankImage: {
    width: 42,
    height: 42,
  },

  avatarFallback: {
    backgroundColor: '#e0bc50',
    borderWidth: 1,
    borderColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },

  rowName: {
    flex: 1,
    minWidth: 0,
    marginLeft: 9,
    justifyContent: 'center',
  },

  name: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.ink,
  },

  sub: {
    fontSize: 16,
    color: COLORS.brown,
    marginTop: 1,
  },

  playerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'nowrap',
    marginTop: 5,
    gap: 7,
  },

  lvChip: {
    backgroundColor: COLORS.chipBlue,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },

  lvChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.teal,
  },

  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },

  badgesText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.gold,
  },

  rowScore: {
    width: 76,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 5,
  },

  points: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.ink,
    lineHeight: 29,
  },

  tag: {
    width: '100%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },


  // LOADING / ERROR

  stateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 42,
    paddingHorizontal: 20,
  },

  stateTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.ink,
    textAlign: 'center',
    marginTop: 10,
  },

  stateText: {
    fontSize: 14,
    color: COLORS.brown,
    textAlign: 'center',
    marginTop: 8,
  },

  retryButton: {
    marginTop: 16,
    backgroundColor: COLORS.ink,
    borderRadius: 18,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },

  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },

  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 18,
    backgroundColor: COLORS.row,
    borderRadius: 18,
  },


  // BOTTOM NAVIGATION

  bottomNav: {
    minHeight: 78,
    backgroundColor: '#FFEA91',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
    paddingTop: 4,
    elevation: 10,
  },

});
