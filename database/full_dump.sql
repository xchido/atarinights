mysqldump: [Warning] Using a password on the command line interface can be insecure.
-- MySQL dump 10.13  Distrib 8.0.45, for Linux (x86_64)
--
-- Host: gateway05.us-east-1.prod.aws.tidbcloud.com    Database: mVbh6ie3Em5UNHaTTrs7Uv
-- ------------------------------------------------------
-- Server version	8.0.11-TiDB-v8.5.3-serverless

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `__drizzle_migrations`
--

DROP TABLE IF EXISTS `__drizzle_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `__drizzle_migrations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `hash` text NOT NULL,
  `created_at` bigint DEFAULT NULL,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `id` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin AUTO_INCREMENT=893328;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `__drizzle_migrations`
--

LOCK TABLES `__drizzle_migrations` WRITE;
/*!40000 ALTER TABLE `__drizzle_migrations` DISABLE KEYS */;
INSERT INTO `__drizzle_migrations` VALUES (1,'814a08e40d7fc2bcfd458759d18319198ca8ae394f2fa15617a78678e9c9c93b',1776750218837),(2,'fd22188ec62a75870508d1d4610b5c223c1c65825dc292b96a6569a2427dc324',1776750870488),(3,'2df8a2099a98162b992330b609fe2b5292ba77929e82e71304e603029227649e',1776751650888),(4,'0ad5c9276e82a2fd96b914378dce4e84422b51ee8c93a931ce2ced9444e4a8f4',1776751650945),(833328,'7c189a3db4e63fca4e716894705913e3e0b2a4c12c4d7fad2262900ed950f0b8',1776983225032),(833329,'2693352f207b4d347eaa40bac661452f8f1297c9243635aa4ab95112fdd9f289',1776984007042),(863328,'bca8858a8b5440ed8b1b2734ae825a078fe02fee9d7bba759ec0b78531a28dff',1777432082498);
/*!40000 ALTER TABLE `__drizzle_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `eventSubmissions`
--

DROP TABLE IF EXISTS `eventSubmissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `eventSubmissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `eventTitle` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `eventType` enum('Tournament','Free Play Night','Special Event') NOT NULL,
  `venueName` varchar(255) NOT NULL,
  `venueAddress` text DEFAULT NULL,
  `startTime` timestamp NOT NULL,
  `recurring` varchar(64) DEFAULT NULL,
  `eventPageUrl` varchar(512) NOT NULL,
  `submitterEmail` varchar(320) NOT NULL,
  `submitterName` varchar(128) DEFAULT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `adminNotes` text DEFAULT NULL,
  `reviewedByUserId` int DEFAULT NULL,
  `reviewedAt` timestamp NULL DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `eventSubmissions`
--

LOCK TABLES `eventSubmissions` WRITE;
/*!40000 ALTER TABLE `eventSubmissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `eventSubmissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `events`
--

DROP TABLE IF EXISTS `events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `events` (
  `id` int NOT NULL AUTO_INCREMENT,
  `venueId` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `eventType` enum('Tournament','Free Play Night','Special Event') NOT NULL,
  `startTime` timestamp NOT NULL,
  `recurring` varchar(32) DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin AUTO_INCREMENT=30001;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `events`
--

LOCK TABLES `events` WRITE;
/*!40000 ALTER TABLE `events` DISABLE KEYS */;
INSERT INTO `events` VALUES (1,1,'Pinball Tournament Tuesday','Weekly pinball tournament with prizes','Tournament','2026-04-22 19:00:00','weekly','2026-04-21 06:09:34','2026-04-21 06:09:34'),(2,6,'Free Play Friday','Extended hours free play night','Free Play Night','2026-04-25 18:00:00','weekly','2026-04-21 06:09:34','2026-04-21 06:09:34'),(3,10,'Retro Gaming Championship','Monthly high score competition across classic titles','Tournament','2026-05-03 14:00:00','monthly','2026-04-21 06:09:34','2026-04-21 06:09:34'),(4,14,'DJ Arcade Night','Live DJ set with arcade gaming','Special Event','2026-04-26 21:00:00',NULL,'2026-04-21 06:09:34','2026-04-21 06:09:34'),(5,17,'Pinball League Night','Competitive pinball league — all skill levels welcome','Tournament','2026-04-23 18:00:00','weekly','2026-04-21 06:09:34','2026-04-21 06:09:34'),(6,13,'Family Game Day','Special family rates and kid-friendly tournaments','Special Event','2026-04-27 11:00:00','monthly','2026-04-21 06:09:35','2026-04-21 06:09:35'),(7,8,'Craft Beer & Quarters Night','New craft beer tappings + discounted tokens','Special Event','2026-04-24 17:00:00','weekly','2026-04-21 06:09:35','2026-04-21 06:09:35'),(8,18,'High Score Challenge','Beat the high score on featured games for prizes','Tournament','2026-05-01 17:00:00','monthly','2026-04-21 06:09:35','2026-04-21 06:09:35');
/*!40000 ALTER TABLE `events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ogImages`
--

DROP TABLE IF EXISTS `ogImages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ogImages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `entityType` varchar(32) NOT NULL,
  `entitySlug` varchar(255) NOT NULL,
  `storageKey` varchar(512) NOT NULL,
  `imageUrl` varchar(512) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin AUTO_INCREMENT=60001;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ogImages`
--

LOCK TABLES `ogImages` WRITE;
/*!40000 ALTER TABLE `ogImages` DISABLE KEYS */;
INSERT INTO `ogImages` VALUES (1,'blog','new-state-unlocked-delaware','generated/1777432226626_e118a3a1.png','/manus-storage/generated/1777432226626_e118a3a1.png','2026-04-29 03:10:27'),(30001,'blog','best-retro-arcades-los-angeles','generated/1777518010650_5148f8db.png','/manus-storage/generated/1777518010650_5148f8db.png','2026-04-30 03:00:11');
/*!40000 ALTER TABLE `ogImages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pendingEmails`
--

DROP TABLE IF EXISTS `pendingEmails`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pendingEmails` (
  `id` int NOT NULL AUTO_INCREMENT,
  `submissionId` int NOT NULL,
  `venueId` int DEFAULT NULL,
  `recipientEmail` varchar(320) NOT NULL,
  `subject` varchar(512) NOT NULL,
  `body` text NOT NULL,
  `sent` int NOT NULL DEFAULT '0',
  `sentAt` timestamp NULL DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin AUTO_INCREMENT=60001;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pendingEmails`
--

LOCK TABLES `pendingEmails` WRITE;
/*!40000 ALTER TABLE `pendingEmails` DISABLE KEYS */;
INSERT INTO `pendingEmails` VALUES (1,30002,30002,'testowner@neonnights.example.com','Your Arcade Listing is LIVE on AtariNights.com! Welcome, Neon Nights Barcade!','Hey there, fellow retro enthusiast!\n\nGet ready to power up, because we\'re thrilled to let you know that your awesome arcade, Neon Nights Barcade (located at 456 Sunset Blvd, Hollywood, CA 90028), has been approved and is now officially LIVE on AtariNights.com!\n\nWe absolutely love what you\'re bringing to the retro gaming scene, and we\'re so excited for our community to discover your spot. You can check out your brand-new listing right here:\n\nhttps://atarinights.com/venue/neon-nights-barcade\n\nThank you so much for contributing to our growing directory and helping us celebrate the golden age of gaming. We\'d be over the moon if you\'d share your listing with your fans and friends!\n\nKeep on gaming!\n\nBest,\nThe Team at AtariNights.com',1,'2026-04-25 04:26:40','2026-04-23 22:35:12'),(30001,60028,60010,'info@atarinights.com','Your Arcade is LIVE on AtariNights.com! Get Ready to Play!','Hey there, fellow retro enthusiast!\n\nWe\'ve got some awesome news! Your submission for Dave & Buster\'s – Wilmington (located at 1324 Justison St, Wilmington, DE 19801) has been approved and is now officially live on AtariNights.com!\n\nCheck out the full listing here: https://atarinights.com/venue/dave-buster-s-wilmington\n\nThank you so much for contributing to our growing directory and helping us connect more players with fantastic arcade experiences. Your input makes AtariNights.com the ultimate guide for retro gaming fun!\n\nFeel free to share this link with your friends, family, and fellow gamers. The more, the merrier!\n\nKeep on gaming!\n\nWarmly,\nThe AtariNights.com Team',1,'2026-04-25 04:26:39','2026-04-25 04:18:47'),(30002,60025,60011,'info@atarinights.com','Your Arcade is LIVE on AtariNights.com! Welcome, Bryan\'s Bowling Center!','Hey there, fellow retro enthusiast!\n\nFantastic news! We\'re thrilled to let you know that Bryan\'s Bowling Center, located at 1103 S Central Ave, Laurel, DE 19956, has been approved and is now officially LIVE on AtariNights.com!\n\nYour venue page is ready for prime time! Check it out here:\nhttps://atarinights.com/venue/bryan-s-bowling-center\n\nThank you so much for taking the time to submit Bryan\'s Bowling Center and for helping us grow the ultimate directory of retro arcades. We couldn\'t do it without amazing contributors like you!\n\nFeel free to share your new listing far and wide – let everyone know where to find the best retro gaming action!\n\nKeep on gaming!\n\nBest,\nThe Team at AtariNights.com\nYour Portal to Retro Arcade Fun!',1,'2026-04-25 04:26:38','2026-04-25 04:21:17'),(30003,60023,60012,'info@atarinights.com','Your Arcade Listing for Mid County Lanes is LIVE on AtariNights.com!','Hey there, fellow retro gaming enthusiast!\n\nWe\'ve got some awesome news to share! Your submission for Mid County Lanes at 875 N Broad St, Middletown, DE 19709 has been reviewed, approved, and is now officially live on AtariNights.com!\n\nGet ready to show off your fantastic arcade to a whole community of gamers looking for their next high score. You can check out your new listing here: https://atarinights.com/venue/mid-county-lanes\n\nThank you so much for taking the time to add Mid County Lanes to our growing directory. Your contribution helps us make AtariNights.com the ultimate guide for retro arcade fun!\n\nFeel free to share your listing with your friends, family, and fellow gamers. The more people who know about Mid County Lanes, the better!\n\nKeep on gaming!\n\nWarmly,\nThe AtariNights.com Team',1,'2026-04-25 04:26:36','2026-04-25 04:23:05'),(30004,60021,60013,'info@atarinights.com','Your Arcade is LIVE on AtariNights.com! Welcome, Lefty\'s Alley & Eats!','Hey there, fellow retro enthusiast!\n\nWe\'ve got some exciting news! Your fantastic venue, Lefty\'s Alley & Eats – Newark (located at 301 College Sq, Newark, DE 19711), has been approved and is now officially LIVE on AtariNights.com!\n\nGet ready for players to discover your awesome arcade! You can check out your new listing right here:\nhttps://atarinights.com/venue/lefty-s-alley-eats-newark\n\nThank you so much for contributing to our growing directory and helping us bring the joy of retro gaming to even more people. Your submission makes our community stronger!\n\nFeel free to share your new page with your fans and friends. The more eyes on your listing, the more players will be lining up for some classic fun!\n\nKeep on gaming!\n\nBest regards,\nThe AtariNights.com Team\nYour Guide to Retro Arcades',1,'2026-04-25 04:26:33','2026-04-25 04:24:49'),(30005,60020,60014,'info@atarinights.com','Great News! Your Arcade Listing is Live on AtariNights.com!','Hey there, fellow arcade enthusiast!\n\nWe\'re absolutely thrilled to let you know that your submission for Lefty\'s Alley & Eats – Lewes, located at 36450 Plaza Blvd, Lewes, DE 19958, has been approved and is now officially live on AtariNights.com!\n\nGet ready for more players to discover your fantastic spot! You can check out your new listing right here:\nhttps://atarinights.com/venue/lefty-s-alley-eats-lewes\n\nThank you so much for contributing to our growing directory. It\'s passionate folks like you who help us bring the joy of retro gaming to everyone. We\'d be super grateful if you could share your new listing with your community – let\'s spread the word!\n\nKeep on gaming!\n\nWarmly,\nThe AtariNights.com Team',1,'2026-04-25 04:26:31','2026-04-25 04:25:12'),(30006,60019,60015,'info@atarinights.com','Your Arcade is LIVE! Main Event – Newark is now on AtariNights.com!','Hey there, fellow retro enthusiast!\n\nWe\'ve got some awesome news! Your submission for Main Event – Newark, located at 2900 Fashion Center Blvd, Newark, DE 19702, has been approved and is now officially LIVE on AtariNights.com!\n\nGet ready to power up! You can check out your venue\'s shiny new page right here: https://atarinights.com/venue/main-event-newark\n\nThank you so much for contributing to our growing directory. Your help makes it easier for gamers everywhere to find their next favorite arcade.\n\nFeel free to share this link with your community and let everyone know they can find Main Event – Newark on AtariNights.com!\n\nKeep on gaming!\n\nBest regards,\nThe AtariNights.com Team',1,'2026-04-25 04:26:30','2026-04-25 04:25:59'),(30007,60018,60016,'info@atarinights.com','Your Arcade is LIVE on AtariNights.com! Welcome, Funtivity Arcade – Newark!','Hey there, fellow arcade enthusiast!\n\nWe\'ve got some fantastic news! Your submission for Funtivity Arcade – Newark has been approved and is now officially LIVE on AtariNights.com! Get ready to power up and celebrate!\n\nYou can find your awesome listing right here:\nhttps://atarinights.com/venue/funtivity-arcade-newark\n\nThank you so much for adding Funtivity Arcade – Newark (located at 141 E Main St, Newark, DE 19711) to our growing directory. Your contribution helps us connect retro gamers with amazing spots like yours across the globe.\n\nFeel free to share your new listing with your fans and friends! Let\'s spread the word and keep the arcade spirit alive and well.\n\nGame on!\n\nWarm regards,\nThe Team at AtariNights.com',1,'2026-04-25 04:30:59','2026-04-25 04:27:32'),(30008,60017,60017,'info@atarinights.com','Your Arcade Listing is LIVE on AtariNights.com! Get Ready to Play!','Hey there, fellow arcade enthusiast!\n\nWe\'ve got some awesome news straight from the pixelated world of AtariNights.com! We\'re thrilled to let you know that your submission for Funtivity Arcade – Wilmington has been approved and is now officially LIVE on our directory!\n\nYou can check out your fantastic new listing right here:\nhttps://atarinights.com/venue/funtivity-arcade-wilmington\n\nThank you so much for taking the time to add Funtivity Arcade – Wilmington to our growing community. Your contribution helps us connect more players with amazing retro experiences!\n\nFeel free to share this link with your friends, family, and fellow gamers. Let\'s spread the word and keep the arcade spirit alive!\n\nGame On!\n\nThe Team at AtariNights.com',1,'2026-04-25 04:30:57','2026-04-25 04:27:59'),(30009,60011,60018,'info@atarinights.com','Your Arcade is LIVE on AtariNights.com! Get Ready to Play!','Hey there, fellow arcade enthusiast!\n\nWe\'re absolutely thrilled to let you know that your submission for Zelky\'s Beach Arcade – North at 5 N Boardwalk, Rehoboth Beach, DE 19971 has been approved and is now officially live on AtariNights.com!\n\nThank you so much for taking the time to contribute to our growing directory. Your passion helps us connect more players with amazing retro gaming spots like yours.\n\nYou can check out your new listing here: https://atarinights.com/venue/zelky-s-beach-arcade-north\n\nFeel free to share this link with your community and on social media! Let\'s get the word out and bring more gamers to your fantastic arcade.\n\nKeep on gaming!\n\nBest,\nThe AtariNights.com Team',1,'2026-04-25 04:30:56','2026-04-25 04:29:34'),(30010,60012,60019,'info@atarinights.com','Your Arcade Listing is LIVE on AtariNights.com! Get Ready to Play!','Hey there, fellow retro enthusiast!\n\nFantastic news! We\'re thrilled to let you know that your submission for Zelky\'s Rooftop Terrace Mini-Golf & Arcade at 113 S Boardwalk, Rehoboth Beach, DE 19971 has been approved and is now officially LIVE on AtariNights.com!\n\nYour awesome venue is ready for gamers to discover. You can check out its brand new home here:\nhttps://atarinights.com/venue/zelky-s-rooftop-terrace-mini-golf-arcade\n\nThank you so much for contributing to our growing directory. It\'s passionate folks like you who help us bring the joy of retro gaming to more people!\n\nFeel free to share your listing far and wide – let everyone know where the best retro fun is happening!\n\nKeep on gaming!\n\nWarmly,\nThe AtariNights.com Team',1,'2026-04-25 04:30:52','2026-04-25 04:29:52'),(30011,60013,60020,'info@atarinights.com','Your Arcade is LIVE on AtariNights.com! Welcome, Zelky\'s – Tanger Outlets Bayside!','Hey there, fellow retro enthusiast!\n\nGet ready to power up, because we\'re thrilled to let you know that Zelky\'s – Tanger Outlets Bayside has been approved and is now officially live on AtariNights.com!\n\nThank you so much for adding your awesome arcade to our growing directory. It\'s contributions like yours that help us build the ultimate guide for arcade lovers everywhere.\n\nYou can check out your brand new listing right here:\nhttps://atarinights.com/venue/zelky-s-tanger-outlets-bayside\n\nFeel free to share this link with your community and let everyone know they can find you on AtariNights.com! We\'re excited to help more gamers discover your fantastic spot.\n\nKeep on gaming!\n\nBest regards,\nThe Team at AtariNights.com\nYour Guide to Retro Arcade Fun!',1,'2026-04-25 04:30:51','2026-04-25 04:30:02');
/*!40000 ALTER TABLE `pendingEmails` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `venueId` int NOT NULL,
  `userId` int DEFAULT NULL,
  `authorName` varchar(128) NOT NULL,
  `rating` int NOT NULL,
  `comment` text DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `openId` varchar(64) NOT NULL,
  `name` text DEFAULT NULL,
  `email` varchar(320) DEFAULT NULL,
  `loginMethod` varchar(64) DEFAULT NULL,
  `role` enum('user','admin') NOT NULL DEFAULT 'user',
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `lastSignedIn` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `users_openId_unique` (`openId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin AUTO_INCREMENT=1170001;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'6qc9WbMTcqLpPURn8uKFwD','Armando Vron Kass','xchido@gmail.com',NULL,'admin','2026-04-21 05:58:43','2026-05-12 04:08:36','2026-05-12 04:08:35');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `venueSubmissions`
--

DROP TABLE IF EXISTS `venueSubmissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `venueSubmissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `venueName` varchar(255) NOT NULL,
  `address` text NOT NULL,
  `phone` varchar(32) DEFAULT NULL,
  `website` varchar(512) DEFAULT NULL,
  `agePolicy` varchar(32) DEFAULT NULL,
  `venueType` varchar(64) DEFAULT NULL,
  `hours` text DEFAULT NULL,
  `notableGames` text DEFAULT NULL,
  `highlights` text DEFAULT NULL,
  `foodOnsite` int NOT NULL DEFAULT '0',
  `pinballFocus` int NOT NULL DEFAULT '0',
  `freePlay` int NOT NULL DEFAULT '0',
  `familyFriendly` int NOT NULL DEFAULT '0',
  `tournaments` int NOT NULL DEFAULT '0',
  `submitterEmail` varchar(320) DEFAULT NULL,
  `submittedByUserId` int DEFAULT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `adminNotes` text DEFAULT NULL,
  `reviewedByUserId` int DEFAULT NULL,
  `reviewedAt` timestamp NULL DEFAULT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin AUTO_INCREMENT=90001;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `venueSubmissions`
--

LOCK TABLES `venueSubmissions` WRITE;
/*!40000 ALTER TABLE `venueSubmissions` DISABLE KEYS */;
INSERT INTO `venueSubmissions` VALUES (30001,'Pixel Palace Arcade','789 Retro Blvd, San Francisco, CA 94102','(415) 555-1234','https://pixelpalace.example.com','All Ages','Arcade','Mon-Sun 10am-11pm','Pac-Man, Galaga, Space Invaders','Classic 80s arcade with over 100 machines',1,0,1,1,0,NULL,NULL,'approved','Verified via browser test - approving to test full pipeline',1,'2026-04-23 22:32:47','2026-04-23 22:13:13','2026-04-23 22:32:47'),(30002,'Neon Nights Barcade','456 Sunset Blvd, Hollywood, CA 90028','323-555-9876','https://neonnights.example.com','21+','Barcade','5pm-2am','Street Fighter II, Mortal Kombat','Craft cocktails and classic arcade games',1,0,0,0,1,'testowner@neonnights.example.com',NULL,'approved',NULL,1,'2026-04-23 22:35:08','2026-04-23 22:34:36','2026-04-23 22:35:07'),(60001,'Test Venue','123 Main St, Wilmington, DE 19801','302-555-1234','https://example.com','All Ages','Arcade','Daily 10am-10pm','Pac-Man','Test venue',0,0,0,1,0,'info@atarinights.com',NULL,'rejected','Test submission - auto-rejected',NULL,'2026-04-25 04:05:27','2026-04-25 03:59:43','2026-04-25 04:05:27'),(60002,'Delaware Pinball Collective','1100 First State Blvd, 2nd Floor, Wilmington, DE 19804','302-228-8988','https://www.delawarepinballcollective.com','All Ages','Pinball Lounge','Tue/Thu/Fri 6pm–10pm · Sat 12pm–6pm · see events calendar for public sessions','Godzilla (Premium), Venom, Medieval Madness, Pulp Fiction, Twilight Zone, 70+ rotating titles','Premier competitive pinball hub in Delaware. 72+ curated machines — one of the largest lineups in the region. Non-profit club; $25 daily guest pass. Hosts IFPA Delaware State & Tour Championships.',0,1,1,1,1,'info@atarinights.com',NULL,'approved','Tier A - auto-approved',1,'2026-04-25 04:05:28','2026-04-25 04:00:00','2026-04-25 04:05:28'),(60003,'The Hideout Arcade Bar & Grille','18693 Coastal Hwy, Rehoboth Beach, DE 19971','302-645-1985','https://www.hideoutarcadebar.com','Mixed','Barcade','Mon–Sun 11:30am–1am','Champion Pub, Terminator 3, The Simpsons Pinball Party, Led Zeppelin, Stranger Things, The Munsters','The Delaware shore\'s definitive barcade. 80s-themed with curated modern Stern/Bally pins plus classic arcade cabs. Full bar, pub food, late-night hours. Beach area\'s premier retro hangout.',1,1,0,0,0,'info@atarinights.com',NULL,'approved','Tier A - auto-approved',1,'2026-04-25 04:05:31','2026-04-25 04:00:02','2026-04-25 04:05:31'),(60004,'Bellefonte Brewing Brewcade','3605 Old Capitol Trl, Wilmington, DE 19808','302-407-6093','https://bellefontebrewingcompany.com/brewcade','Mixed','Barcade','Mon–Thu 3pm–9pm · Fri 3pm–10pm · Sat 12pm–10pm · Sun 12pm–8pm','Iron Maiden, Star Trek, The Simpsons, Batman, Party Zone, ~7 rotating pinball + classic video cabs','Brewery-run barcade confirmed as a legit pinball stop. Strong machine density for a taproom; 50¢ pins / 25¢ arcade. Regular community traffic from the Wilmington scene.',0,1,0,0,0,'info@atarinights.com',NULL,'approved','Tier A - auto-approved',1,'2026-04-25 04:05:33','2026-04-25 04:00:04','2026-04-25 04:05:33'),(60005,'1984','2511 W 4th St, Wilmington, DE 19805','302-384-6479','https://1984wilmington.com','21+','Barcade','Tue–Thu 5pm–1am · Fri–Sat 5pm–2am','Tapper, Ms. Pac-Man, Galaga, Tron, Donkey Kong','Wilmington\'s authentic 80s/90s dive barcade. Zero redemption — every machine is a named classic, all well-maintained. The purest barcade experience in Delaware.',0,1,0,0,0,'info@atarinights.com',NULL,'approved','Tier A - auto-approved',1,'2026-04-25 04:05:34','2026-04-25 04:00:06','2026-04-25 04:05:34'),(60006,'Vince\'s Sports Center','14 Gender Rd, Newark, DE 19713','302-738-4859','https://www.vincessports.com','All Ages','Arcade','Sun–Thu 10am–9pm · Fri–Sat 10am–10pm · Par-3 course 8:30am to dusk','Donkey Kong, Ms. Pac-Man, Centipede, Galaga, Star Wars Pinball (Stern), Jurassic Park, ~50 total machines','18-acre family sports complex (est. 1981) with a 50+ machine token-operated arcade plus dual mini-golf courses and batting cages. Primary Newark-area arcade destination.',0,1,0,1,0,'info@atarinights.com',NULL,'approved','Tier A - auto-approved',1,'2026-04-25 04:05:35','2026-04-25 04:00:08','2026-04-25 04:05:35'),(60007,'Shore Fun Family Fun Center','108 Garfield Pkwy, Bethany Beach, DE 19930','302-402-3077','https://www.shorefunbethany.com','All Ages','Arcade','Seasonal — daily in summer; reduced off-season hours (see website/Facebook)','Pinball machines, Skee-Ball, Air Hockey, mix of classic and modern arcade titles (lineup rotates)','Standalone family arcade just off the Bethany Beach boardwalk marketed explicitly around pinball, skee-ball, and arcade games — not pure ticket farming. Primary arcade hub for the Bethany/Fenwick shore stretch.',0,1,0,1,0,'info@atarinights.com',NULL,'approved','Tier A - auto-approved',1,'2026-04-25 04:05:36','2026-04-25 04:00:10','2026-04-25 04:05:36'),(60008,'Captain\'s Quarters Arcade','35291 Atlantic Ave, Millville, DE 19967','302-537-1329','https://www.captainsquartersde.com','All Ages','Arcade','Open 362 days/year · typically 10am–9pm or later (see website)','Deadpool, Iron Maiden, Godzilla (Stern), multiple rows of modern video and redemption cabinets, Air Hockey, skill games','Year-round indoor arcade at the Millville Boardwalk — confirmed via Bethany-Fenwick Chamber (362 days/year). Combined with go-karts and ice cream. Major family arcade anchor for the Bethany/Fenwick shore corridor.',0,1,0,1,0,'info@atarinights.com',NULL,'approved','Tier A - auto-approved',1,'2026-04-25 04:05:37','2026-04-25 04:00:12','2026-04-25 04:05:37'),(60009,'Zelky\'s Beach Arcade – South','115 S Boardwalk, Rehoboth Beach, DE 19971','302-227-2511','https://zelkys.com','All Ages','Arcade','Daily 10am–12am in season (~April–October) · reduced off-season (see website)','Twilight Zone, Addams Family, Medieval Madness, Black Knight 2000, Whirlwind, rare Japanese rhythm games','Widely respected as having the best-maintained machines on the East Coast. The enthusiast\'s choice among Zelky\'s locations. Family-run Rehoboth boardwalk institution for 25+ years.',0,1,0,1,0,'info@atarinights.com',NULL,'approved','Tier A - auto-approved',1,'2026-04-25 04:05:37','2026-04-25 04:00:14','2026-04-25 04:05:37'),(60010,'Pinball Gallery','810 Lancaster Ave, Malvern, PA 19355','484-690-3000','https://pinballgallery.net','All Ages','Pinball Lounge','Mon–Thu 3pm–10pm · Fri 3pm–11pm · Sat 10am–11pm','Jaws, Labyrinth, Addams Family, DDR, TMNT, X-Men, The Simpsons, 100+ total machines','THE primary out-of-state anchor for DE players (~30 miles from Wilmington). One of the largest curated pinball lineups on the East Coast on free-play admission. Major IFPA tournament host. 50/50 split of pins and classic arcade cabs.',0,1,1,1,1,'info@atarinights.com',NULL,'approved','Tier A - auto-approved',1,'2026-04-25 04:05:38','2026-04-25 04:00:17','2026-04-25 04:05:38'),(60011,'Zelky\'s Beach Arcade – North','5 N Boardwalk, Rehoboth Beach, DE 19971','302-227-1040','https://zelkys.com','All Ages','Arcade','Daily 10am–11pm (Seasonal: ~April–October)','Mario Kart Arcade GP, Halo: Fireteam Raven, Skee-Ball, modern video mix','Massive boardwalk facility focusing on modern spectacle and large-scale interactive games. Part of the long-standing Zelky\'s family-run boardwalk operation.',0,0,0,1,0,'info@atarinights.com',NULL,'approved',NULL,1,'2026-04-25 04:29:31','2026-04-25 04:00:19','2026-04-25 04:29:30'),(60012,'Zelky\'s Rooftop Terrace Mini-Golf & Arcade','113 S Boardwalk, Rehoboth Beach, DE 19971','302-227-1044','https://zelkys.com/our-locations/','All Ages','Arcade','Daily in summer — seasonal hours (see website)','Cluster of arcade and redemption games supporting rooftop mini-golf (titles rotate seasonally)','Rooftop mini-golf with its own dedicated arcade game room cluster directly above Zelky\'s South. Separate floor and entrance — qualifies as a mini-golf + arcade complex on the Rehoboth boardwalk.',0,0,0,1,0,'info@atarinights.com',NULL,'approved',NULL,1,'2026-04-25 04:29:48','2026-04-25 04:00:21','2026-04-25 04:29:48'),(60013,'Zelky\'s – Tanger Outlets Bayside','36706 Bayside Outlet Dr, Suite 470, Rehoboth Beach, DE 19971','302-227-1043','https://zelkys.com','All Ages','Arcade','See website for current hours','Contemporary arcade mix (specific titles not listed)','Extension of the Zelky\'s boardwalk brand into Tanger Outlets. More FEC-like than the boardwalk sites but part of the same long-standing family operation.',0,0,0,1,0,'info@atarinights.com',NULL,'approved',NULL,1,'2026-04-25 04:29:58','2026-04-25 04:00:23','2026-04-25 04:29:57'),(60014,'Funland Rehoboth','6 Delaware Ave & Boardwalk, Rehoboth Beach, DE 19971','302-227-1921','https://funlandrehoboth.com','All Ages','Arcade','Seasonal — typically May–September (see website for exact hours)','Skee-Ball, midway-style games, video and redemption arcade machines','Historic Rehoboth Beach amusement park with a substantial indoor arcade component and decades of local history. Core Delaware shore family stop.',0,0,0,1,0,'info@atarinights.com',NULL,'rejected',NULL,1,'2026-04-25 04:30:31','2026-04-25 04:00:25','2026-04-25 04:30:30'),(60015,'Lighthouse Beach Golf – Millville Boardwalk','35287 Atlantic Ave, Millville, DE 19967',NULL,'https://www.millvilleboardwalk.com/bethany-beach-de','All Ages','Arcade','Open most days in warm season — hours aligned with Millville Boardwalk (see website)','Mini-golf course plus access to Captain\'s Quarters arcade next door','Mini-golf component of the Millville Boardwalk complex marketed jointly with Captain\'s Quarters Arcade. Together they form a mini-golf + arcade destination.',0,0,0,1,0,'info@atarinights.com',NULL,'rejected','no arcade',1,'2026-04-25 04:29:15','2026-04-25 04:00:27','2026-04-25 04:29:15'),(60016,'Viking Golf & Thunder Lagoon','38960 Island St, Fenwick Island, DE 19944','302-539-1644','https://fenwickfun.com','All Ages','Arcade','Seasonal — generally daily in summer with variable shoulder-season hours (see website)','Boardwalk-style arcades and midway games: mix of video, redemption, and skill games','Large shore complex combining 19-hole Viking-themed mini-golf, Thunder Lagoon waterpark, go-karts, and a classic boardwalk arcade area. Fenwick Island\'s main amusement hub.',0,0,0,1,0,'info@atarinights.com',NULL,'rejected',NULL,1,'2026-04-25 04:28:38','2026-04-25 04:00:29','2026-04-25 04:28:37'),(60017,'Funtivity Arcade – Wilmington','1007 N Orange St, Wilmington, DE 19801','302-502-3070','https://www.funtivityarcade.com','All Ages','Arcade','Mon–Thu 12pm–9pm · Fri 12pm–10pm · Sat 11am–10pm · Sun 11am–8pm','Modern video and redemption arcade lineup (specific titles not consistently listed)','One of the few standalone dedicated arcades in downtown Wilmington. Focused game floor with party packages.',0,0,0,1,0,'info@atarinights.com',NULL,'approved',NULL,1,'2026-04-25 04:27:55','2026-04-25 04:00:32','2026-04-25 04:27:54'),(60018,'Funtivity Arcade – Newark','141 E Main St, Newark, DE 19711',NULL,'https://www.funtivityarcade.com','All Ages','Arcade','Afternoons–late evening daily (see website)','Large mix of modern video, ticket, and skill games (specific titles not listed)','Standalone dedicated arcade on Newark\'s Main Street with a sizable game floor and private party options. One of the few pure arcades in this college town.',0,0,0,1,0,'info@atarinights.com',NULL,'approved',NULL,1,'2026-04-25 04:27:28','2026-04-25 04:00:34','2026-04-25 04:27:28'),(60019,'Main Event – Newark','2900 Fashion Center Blvd, Newark, DE 19702','302-722-9466','https://www.mainevent.com/locations/delaware/newark/','All Ages','Arcade','Daily 11am–12am (Fri–Sat til 1:30am)','Asphalt 9, Jurassic Park, Space Invaders Frenzy, 100+ modern and some retro arcade games','Major regional arcade floor with high game volume. Note: Chain FEC — heavily modern/ticket-focused, not a curated retro spot.',1,0,0,1,0,'info@atarinights.com',NULL,'approved',NULL,1,'2026-04-25 04:25:55','2026-04-25 04:00:36','2026-04-25 04:25:55'),(60020,'Lefty\'s Alley & Eats – Lewes','36450 Plaza Blvd, Lewes, DE 19958','302-864-6000','https://iloveleftys.com','All Ages','Arcade','Daily 11am–10pm (Fri–Sat til 12am)','Rick & Morty Pinball, Pac-Man Battle Royale, Halo, mix of classic and modern titles','Upscale bowling and entertainment center with a thoughtfully curated arcade floor. Arcade is a major identity pillar — not an afterthought.',1,1,0,1,0,'info@atarinights.com',NULL,'approved',NULL,1,'2026-04-25 04:25:08','2026-04-25 04:00:38','2026-04-25 04:25:08'),(60021,'Lefty\'s Alley & Eats – Newark','301 College Sq, Newark, DE 19711','302-864-6001','https://iloveleftys.com/newark/','All Ages','Arcade','See website for current hours','Large modern arcade mix including pinball; marketed as Best Pinball Arcade Games in Newark, DE','All-in-one venue with 7,000 sq. ft. arcade floor alongside 16 tenpin lanes, 4 duckpin lanes, Topgolf Swing Suites, digital axe throwing, and a live entertainment stage.',1,1,0,1,1,'info@atarinights.com',NULL,'approved',NULL,1,'2026-04-25 04:24:45','2026-04-25 04:00:40','2026-04-25 04:24:44'),(60022,'Trolley Tap House','1616 Delaware Ave, Wilmington, DE 19806','302-652-2255','https://trolleytaphouse.com','Mixed','Barcade','Daily 11am–1am','Bride of Pinbot, Star Wars, rotating Stern tables','The definitive barcade for the Wilmington professional crowd. Machines updated frequently. Strong local reputation.',0,1,0,0,0,'info@atarinights.com',NULL,'rejected',NULL,1,'2026-04-25 04:30:46','2026-04-25 04:00:42','2026-04-25 04:30:46'),(60023,'Mid County Lanes','875 N Broad St, Middletown, DE 19709','302-378-0677','https://midcountylanes.com','All Ages','Arcade','Daily 10am–11pm','Killer Instinct, Street Fighter II, Tekken, Neo Geo MVS','Retains a dedicated classic arcade room honoring the 90s fighting game era. One of the few venues in lower Delaware with a committed retro arcade corner.',0,0,0,1,0,'info@atarinights.com',NULL,'approved',NULL,1,'2026-04-25 04:23:01','2026-04-25 04:00:44','2026-04-25 04:23:01'),(60024,'Bar XIII','1710 Philadelphia Pike, Wilmington, DE 19809','302-746-7733','https://barxiii.com','21+','Barcade','Daily 8pm–1am','Classic retro cabinets, rotating selection','Known for \'Classic Video Games & Comedy\' nights. Machines are core to the venue\'s gritty alternative identity.',0,1,0,0,0,'info@atarinights.com',NULL,'rejected',NULL,1,'2026-04-25 04:22:27','2026-04-25 04:00:46','2026-04-25 04:22:27'),(60025,'Bryan\'s Bowling Center','1103 S Central Ave, Laurel, DE 19956','302-875-7400','https://bryansbowling.com','All Ages','Arcade','Daily 10am–10pm','Arcade Classics, Racing Games','Reliable southern Delaware stop that maintains a mix of legacy arcade machines and modern favorites alongside bowling.',0,0,0,1,0,'info@atarinights.com',NULL,'approved',NULL,1,'2026-04-25 04:21:13','2026-04-25 04:00:48','2026-04-25 04:21:12'),(60026,'Movies at Midway','18585 Coastal Hwy, Rehoboth Beach, DE 19971','302-645-0200','https://moviesatmidway.com','All Ages','Arcade','Daily 12pm–11pm','Pirates of the Caribbean Pinball, Racing Games','Surprisingly robust arcade lobby for a movie theater — includes rare pinball tables. Good micro-stop for shore visitors.',0,1,0,1,0,'info@atarinights.com',NULL,'rejected',NULL,1,'2026-04-25 04:20:02','2026-04-25 04:00:50','2026-04-25 04:20:02'),(60027,'Pizza King – Seaford','300 Virginia Ave, Seaford, DE 19973','302-629-2250','https://www.pizzakingde.com','All Ages','Arcade','See venue for current hours','The Lord of the Rings (Stern)','One high-quality Stern title in a classic pizza-and-pinball setting. Micro-stop worth noting for southern Delaware pinball completeness.',1,1,0,1,0,'info@atarinights.com',NULL,'rejected',NULL,1,'2026-04-25 04:19:29','2026-04-25 04:00:53','2026-04-25 04:19:28'),(60028,'Dave & Buster\'s – Wilmington','1324 Justison St, Wilmington, DE 19801','302-384-5266','https://www.daveandbusters.com/us/en/about/locations/wilmington','All Ages','Arcade','Daily 11am–12am (Fri–Sat til 1am)','Massive modern arcade floor with 200+ games including VR, racing sims, and some retro titles','National chain FEC in Wilmington\'s Riverfront. Included for regional completeness — not a curated retro spot, but the largest game floor in the state.',1,0,0,1,0,'info@atarinights.com',NULL,'approved',NULL,1,'2026-04-25 04:18:44','2026-04-25 04:00:55','2026-04-25 04:18:44');
/*!40000 ALTER TABLE `venueSubmissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `venues`
--

DROP TABLE IF EXISTS `venues`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `venues` (
  `id` int NOT NULL AUTO_INCREMENT,
  `slug` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `region` varchar(64) NOT NULL,
  `city` varchar(128) NOT NULL,
  `state` varchar(8) NOT NULL DEFAULT 'CA',
  `address` text NOT NULL,
  `lat` decimal(10,6) NOT NULL,
  `lng` decimal(10,6) NOT NULL,
  `phone` varchar(32) DEFAULT '',
  `website` varchar(512) DEFAULT '',
  `agePolicy` enum('All Ages','21+','Mixed') NOT NULL,
  `venueType` varchar(64) NOT NULL,
  `hours` text DEFAULT NULL,
  `foodOnsite` int NOT NULL DEFAULT '0',
  `pinballFocus` int NOT NULL DEFAULT '0',
  `freePlay` int NOT NULL DEFAULT '0',
  `freePlayNotes` text DEFAULT NULL,
  `highlights` text DEFAULT NULL,
  `games` json DEFAULT NULL,
  `active` int NOT NULL DEFAULT '1',
  `featured` int NOT NULL DEFAULT '0',
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) /*T![clustered_index] CLUSTERED */,
  UNIQUE KEY `venues_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin AUTO_INCREMENT=90001;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `venues`
--

LOCK TABLES `venues` WRITE;
/*!40000 ALTER TABLE `venues` DISABLE KEYS */;
INSERT INTO `venues` VALUES (1,'eightytwo','EightyTwo','LA Area','Los Angeles','CA','707 E 4th Pl, Los Angeles 90013',34.039700,-118.232600,'(213) 626-8200','https://eightytwo.la','21+','Barcade','Tue–Fri 5pm–2am · Sat–Sun 2pm–2am · Mon closed',1,1,0,'Free entry','55+ rotating vintage pinball & arcade machines · full craft bar · 10 draft beers · nightly DJs · 3,000 sq ft outdoor patio · pinball tournaments Tuesdays','[\"Pinball\", \"Pac-Man\", \"Galaga\", \"Street Fighter II\", \"Donkey Kong\"]',1,1,'2026-04-21 06:09:33','2026-04-21 06:09:33'),(2,'barcade-la','Barcade','LA Area','Los Angeles','CA','5684 York Blvd, Los Angeles 90042',34.110500,-118.203200,'(323) 274-4798','https://barcade.com','Mixed','Barcade','Mon–Fri 4pm–2am · Sat–Sun 12pm–2am',1,1,1,'Tokens included with drinks','National barcade chain · 50+ vintage arcade games · rotating craft beer selection · bar food menu · Highland Park neighborhood','[\"Pac-Man\", \"Galaga\", \"Donkey Kong\", \"Frogger\", \"Centipede\", \"Asteroids\"]',1,0,'2026-04-21 06:09:33','2026-04-21 06:09:33'),(3,'player-one','Player One','LA Area','North Hollywood','CA','5126 Lankershim Blvd, North Hollywood 91601',34.169700,-118.376700,'(818) 358-4451','https://playeronearcadebar.com','21+','Barcade','Tue–Thu 5pm–12am · Fri–Sat 5pm–2am · Sun 3pm–12am · Mon closed',1,1,0,'Coin-operated','Themed cocktails inspired by classic games · retro console stations · regular gaming tournaments · NoHo Arts District location','[\"Street Fighter\", \"Mortal Kombat\", \"NBA Jam\", \"Tekken\", \"Marvel vs Capcom\"]',1,0,'2026-04-21 06:09:33','2026-04-21 06:09:33'),(4,'walts-bar','Walt\'s Bar','LA Area','Los Angeles','CA','4680 Eagle Rock Blvd, Los Angeles 90041',34.139700,-118.209700,'(323) 739-6767','https://www.instagram.com/waltsbar/','21+','Barcade','Daily 5pm–2am',0,1,0,'Coin-operated','Neighborhood dive bar with pinball & arcade games · Eagle Rock · laid-back atmosphere · cheap drinks · jukebox','[\"Pinball\", \"Ms. Pac-Man\", \"Galaga\"]',1,0,'2026-04-21 06:09:33','2026-04-21 06:09:33'),(5,'blipsy-bar','Blipsy Bar','LA Area','Los Angeles','CA','369 N Western Ave, Los Angeles 90004',34.079400,-118.308700,'(323) 461-7067','https://instagram.com/blipsybar','21+','Barcade','Daily 8pm–2am',0,1,0,'Coin-operated','Former pizza parlor turned dive barcade · classic arcade games · pinball · strong drinks · eclectic East Hollywood vibes','[\"Pinball\", \"Pac-Man\", \"Space Invaders\"]',1,0,'2026-04-21 06:09:33','2026-04-21 06:09:33'),(6,'neon-retro-arcade','Neon Retro Arcade','LA Area','Pasadena','CA','28 S Raymond Ave, Pasadena 91105',34.144700,-118.151400,'(626) 568-2924','https://neonretroarcade.com','All Ages','Arcade','Mon–Thu 11am–11pm · Fri–Sat 11am–12am · Sun 11am–10pm',0,1,1,'$15/hr unlimited play','50+ classic arcade games & pinball all on free play · family-friendly · Old Town Pasadena · birthday party packages · neon-lit atmosphere','[\"Pac-Man\", \"Galaga\", \"Space Invaders\", \"Donkey Kong\", \"Frogger\", \"Pinball\"]',1,1,'2026-04-21 06:09:33','2026-04-21 06:09:33'),(7,'vintage-arcade-superstore','Vintage Arcade Superstore','LA Area','Glendale','CA','4334 San Fernando Rd, Glendale 91204',34.139700,-118.255700,'(818) 246-2255','https://vintagearcade.net','All Ages','Arcade','Mon–Sat 11am–7pm · Sun 12pm–5pm',0,1,1,'Free to play showroom','Buy, sell & play vintage arcade machines · massive showroom · restoration services · free to play while browsing · collector paradise','[\"Pac-Man\", \"Galaga\", \"Defender\", \"Robotron\", \"Tempest\", \"Asteroids\"]',1,0,'2026-04-21 06:09:33','2026-04-21 06:09:33'),(8,'coin-op-game-room-north-park','Coin-Op Game Room — North Park','San Diego','San Diego','CA','3926 30th St, San Diego 92104',32.745100,-117.129600,'(619) 255-8523','https://coinopgameroom.com','21+','Barcade','Mon–Thu 4pm–12am · Fri 4pm–2am · Sat 11am–2am · Sun 11am–12am',1,1,1,'Quarters 50¢–$1','40+ classic arcade games · pinball · artisan pizza · craft cocktails & local beers · North Park neighborhood · outdoor patio','[\"Pac-Man\", \"Street Fighter II\", \"NBA Jam\", \"Pinball\", \"Skee-Ball\"]',1,0,'2026-04-21 06:09:33','2026-04-21 06:09:33'),(9,'coin-op-game-room-gaslamp','Coin-Op Game Room — Gaslamp','San Diego','San Diego','CA','789 Sixth Ave, San Diego 92101',32.715700,-117.161100,'(619) 546-6441','https://coinopgameroom.com','21+','Barcade','Mon–Thu 4pm–12am · Fri 4pm–2am · Sat 11am–2am · Sun 11am–12am',1,1,1,'Quarters 50¢–$1','40+ classic arcade games · pinball · artisan pizza · craft cocktails · Gaslamp Quarter location · two floors','[\"Pac-Man\", \"Galaga\", \"Mortal Kombat\", \"Pinball\", \"Air Hockey\"]',1,0,'2026-04-21 06:09:33','2026-04-21 06:09:33'),(10,'arcade-monsters-san-diego','Arcade Monsters San Diego','San Diego','San Diego','CA','704 J St, San Diego 92101',32.716200,-117.158400,'(888) 652-5055','https://arcademonsters.com','All Ages','Arcade','Check website for current hours',1,1,1,'Unlimited wristbands','13,000 sq ft · 2 floors · 200+ arcade games · 19 pinball machines · blacklight murals & anime art · restaurant & full bar · party rooms','[\"Pac-Man\", \"Street Fighter\", \"Dance Dance Revolution\", \"Pinball\", \"Mario Kart\"]',1,1,'2026-04-21 06:09:33','2026-04-21 06:09:33'),(11,'captains-arcade-showroom','Captain\'s Arcade Showroom','Orange County','Orange County','CA','4411 E. La Palma Ave, Anaheim, CA 92807',33.787900,-117.853100,'See website','https://captainsarcadeshowroom.com','All Ages','Arcade','By appointment / event days (check website)',0,1,0,'Pay per play','70+ new & refurbished pinball machines for sale & play · official Stern Pinball distributor · event space available','[\"Pinball\"]',1,0,'2026-04-21 06:09:33','2026-04-21 06:09:33'),(12,'arcade-2084','Arcade 2084','Orange County','Anaheim','CA','Anaheim Packing House area (check social)',33.836600,-117.914300,'N/A','https://instagram.com/arcade2084','All Ages','Arcade','Select weekends only — check social media in advance',0,1,1,'$10 all-night','Private golden-age 1980s collection in immaculate condition · $10 = free play all night · pinball + console center (Atari, Nintendo) · 80s soundtrack','[\"Pac-Man\", \"Galaga\", \"Donkey Kong\", \"Atari 2600\", \"Nintendo NES\", \"Pinball\"]',1,0,'2026-04-21 06:09:34','2026-04-21 06:09:34'),(13,'retrovolt-arcade','Retrovolt Arcade','Inland Empire','Calimesa','CA','544 Myrtlewood Dr, Calimesa 92320',34.001900,-117.058900,'(951) 675-7582','https://retrovoltarcade.com','All Ages','Arcade','Wed–Fri 5pm–11pm · Sat–Sun 11am–11pm · Mon–Tue closed',0,1,1,'$10/hr or day pass','44 arcade games + 24 pinball all on free play · family-friendly · private party room · owner-operated & passionate about preservation','[\"Pac-Man\", \"Galaga\", \"Pinball\", \"Donkey Kong\", \"Space Invaders\"]',1,0,'2026-04-21 06:09:34','2026-04-21 06:09:34'),(14,'emporium-arcade-bar','Emporium Arcade Bar','San Francisco','San Francisco','CA','616 Divisadero St, San Francisco 94117',37.774900,-122.437100,'(415) 295-5312','https://emporiumarcadebar.com','21+','Barcade','Mon–Fri 4pm–2am · Sat–Sun 2pm–2am',1,1,0,'Tokens $0.25','Inside 100-yr-old Harding Theater · largest arcade selection in SF · pinball, pool, air hockey, shuffleboard, skee-ball, foosball · nightly DJs · live stage','[\"Pinball\", \"Pool\", \"Air Hockey\", \"Skee-Ball\", \"Pac-Man\", \"Street Fighter\"]',1,0,'2026-04-21 06:09:34','2026-04-21 06:09:34'),(15,'free-gold-watch','Free Gold Watch','San Francisco','San Francisco','CA','1767 Waller St, San Francisco 94117',37.769400,-122.448100,'(415) 876-4444','https://freegoldwatch.com','All Ages','Arcade','Mon–Tue 10am–7pm · Wed–Thu 10am–8pm · Fri 10am–7pm · Sat–Sun 1pm–6/7pm',0,1,0,'Pay per play','60+ pinball machines — most in SF · hybrid screen-print shop & arcade · \'Secret Ju-Ju Gallery\' vintage loan machines from Pacific Pinball Museum','[\"Pinball\"]',1,0,'2026-04-21 06:09:34','2026-04-21 06:09:34'),(16,'musee-mecanique','Musée Mécanique','San Francisco','San Francisco','CA','Pier 45, Fisherman\'s Wharf, SF 94133',37.809900,-122.415300,'(415) 346-2000','https://museemecanique.com','All Ages','Museum','Daily 10am–8pm',0,1,1,'Free admission','300+ mechanical machines from 1800s–present · free entry · pay per machine · penny arcade relics, fortune tellers, vintage pinball · historic SF institution since 1933','[\"Vintage Mechanical Games\", \"Pinball\", \"Fortune Tellers\", \"Penny Arcade\"]',1,0,'2026-04-21 06:09:34','2026-04-21 06:09:34'),(17,'pacific-pinball-museum','Pacific Pinball Museum','Bay Area','Alameda','CA','1510 Webster St, Alameda 94501',37.772100,-122.247700,'(510) 769-1349','https://pacificpinball.org','All Ages','Museum','Tue–Thu 11am–9pm · Fri–Sat 11am–10pm · Sun 11am–9pm · Mon closed',0,1,1,'Unlimited (admission)','100+ playable pinball machines 1940s–present · 5 chronological rooms · non-profit · rotating exhibits · STEAM education · leagues & family programs','[\"Pinball\"]',1,0,'2026-04-21 06:09:34','2026-04-21 06:09:34'),(18,'high-scores-arcade-alameda','High Scores Arcade — Alameda','Bay Area','Alameda','CA','1414 Park St, Alameda 94501',37.776200,-122.241600,'(609) 468-3083','https://highscoresarcade.com','All Ages','Arcade','Thu 5pm–10pm · Fri 3pm–12am · Sat–Sun 12:30pm–12am · Mon–Wed closed',0,1,1,'$10/hr unlimited','170+ game collection (one of West Coast\'s largest) · 40+ on floor at a time · cheap beer & seltzer for adults · Donkey Kong, Tron, Spy Hunter, Neo Geo','[\"Donkey Kong\", \"Tron\", \"Spy Hunter\", \"Neo Geo\", \"Pac-Man\", \"Galaga\"]',1,0,'2026-04-21 06:09:34','2026-04-21 06:09:34'),(19,'high-scores-arcade-monterey','High Scores Arcade — Monterey','Central Coast','Monterey','CA','459 Alvarado St, Monterey 93940',36.600200,-121.894700,'(609) 468-3083','https://highscoresarcade.com','All Ages','Arcade','Check website for current hours',0,1,1,'$10/hr unlimited','Sister location to Alameda · 40+ games from same massive 170+ collection · $10/hr unlimited play · opened 2023 · excellent Central Coast destination','[\"Pac-Man\", \"Galaga\", \"Donkey Kong\", \"Street Fighter\"]',1,0,'2026-04-21 06:09:34','2026-04-21 06:09:34'),(20,'pixels-arcade-taproom','Pixels Arcade & Taproom','Bay Area','San Rafael','CA','1137 4th St, San Rafael 94901',37.973500,-122.531000,'(415) 785-3125','https://pixelsarcadetaproom.com','Mixed','Barcade','Mon 6pm–10pm · Tue–Thu 3pm–10pm · Fri 1pm–11pm · Sat–Sun 11am–10/11pm',1,1,1,'$10–12/hr free play','Marin County\'s only retro arcade taproom · 30+ arcade games · 12 pinball machines · console lounge · self-pour craft beer · wood-fired pizza · karaoke nights','[\"Pac-Man\", \"Pinball\", \"Console Games\", \"Galaga\"]',1,0,'2026-04-21 06:09:34','2026-04-21 06:09:34'),(21,'coin-op-game-room-sacramento','Coin-Op Game Room — Sacramento','Sacramento','Sacramento','CA','908 K St, Sacramento 95814',38.581600,-121.494400,'(916) 661-6983','https://coinopgameroom.com','21+','Barcade','Tue–Thu 5pm–12am · Fri 5pm–2am · Sat 2pm–2am · Sun 2pm–12am · Mon closed',1,1,0,'Quarters 50¢–$1','40+ classic arcade games · pinball · artisan pizza by slice/pie · craft cocktails & local beers · outdoor patio w/ giant Jenga · near Golden One Center','[\"Pac-Man\", \"Galaga\", \"Pinball\", \"Skee-Ball\"]',1,0,'2026-04-21 06:09:34','2026-04-21 06:09:34'),(30001,'pixel-palace-arcade','Pixel Palace Arcade','San Francisco','San Francisco','CA','789 Retro Blvd, San Francisco, CA 94102',37.778687,-122.421242,'(415) 555-1234','https://pixelpalace.example.com','All Ages','Arcade','Mon-Sun 10am-11pm',1,0,1,NULL,'Classic 80s arcade with over 100 machines','[\"Pac-Man\", \"Galaga\", \"Space Invaders\"]',1,0,'2026-04-23 22:32:47','2026-04-23 22:32:47'),(30002,'neon-nights-barcade','Neon Nights Barcade','Los Angeles','Los Angeles','CA','456 Sunset Blvd, Hollywood, CA 90028',34.062628,-118.246551,'323-555-9876','https://neonnights.example.com','21+','Barcade','5pm-2am',1,0,0,NULL,'Craft cocktails and classic arcade games','[\"Street Fighter II\", \"Mortal Kombat\"]',1,0,'2026-04-23 22:35:08','2026-04-23 22:35:08'),(60001,'delaware-pinball-collective','Delaware Pinball Collective','New Castle','Wilmington','DE','1100 First State Blvd, 2nd Floor, Wilmington, DE 19804',39.708067,-75.635796,'302-228-8988','https://www.delawarepinballcollective.com','All Ages','Pinball Lounge','Tue/Thu/Fri 6pm–10pm · Sat 12pm–6pm · see events calendar for public sessions',0,1,1,NULL,'Premier competitive pinball hub in Delaware. 72+ curated machines — one of the largest lineups in the region. Non-profit club; $25 daily guest pass. Hosts IFPA Delaware State & Tour Championships.','[\"Godzilla (Premium)\", \"Venom\", \"Medieval Madness\", \"Pulp Fiction\", \"Twilight Zone\", \"70+ rotating titles\"]',1,0,'2026-04-25 04:05:31','2026-04-25 04:06:23'),(60002,'the-hideout-arcade-bar-grille','The Hideout Arcade Bar & Grille','Sussex','Rehoboth Beach','DE','18693 Coastal Hwy, Rehoboth Beach, DE 19971',38.735555,-75.138625,'302-645-1985','https://www.hideoutarcadebar.com','Mixed','Barcade','Mon–Sun 11:30am–1am',1,1,0,NULL,'The Delaware shore\'s definitive barcade. 80s-themed with curated modern Stern/Bally pins plus classic arcade cabs. Full bar, pub food, late-night hours. Beach area\'s premier retro hangout.','[\"Champion Pub\", \"Terminator 3\", \"The Simpsons Pinball Party\", \"Led Zeppelin\", \"Stranger Things\", \"The Munsters\"]',1,0,'2026-04-25 04:05:32','2026-04-25 04:06:23'),(60003,'bellefonte-brewing-brewcade','Bellefonte Brewing Brewcade','New Castle','Wilmington','DE','3605 Old Capitol Trl, Wilmington, DE 19808',39.730706,-75.633714,'302-407-6093','https://bellefontebrewingcompany.com/brewcade','Mixed','Barcade','Mon–Thu 3pm–9pm · Fri 3pm–10pm · Sat 12pm–10pm · Sun 12pm–8pm',0,1,0,NULL,'Brewery-run barcade confirmed as a legit pinball stop. Strong machine density for a taproom; 50¢ pins / 25¢ arcade. Regular community traffic from the Wilmington scene.','[\"Iron Maiden\", \"Star Trek\", \"The Simpsons\", \"Batman\", \"Party Zone\", \"~7 rotating pinball + classic video cabs\"]',1,0,'2026-04-25 04:05:34','2026-04-25 04:06:24'),(60004,'1984','1984','New Castle','Wilmington','DE','2511 W 4th St, Wilmington, DE 19805',39.752071,-75.578920,'302-384-6479','https://1984wilmington.com','21+','Barcade','Tue–Thu 5pm–1am · Fri–Sat 5pm–2am',0,1,0,NULL,'Wilmington\'s authentic 80s/90s dive barcade. Zero redemption — every machine is a named classic, all well-maintained. The purest barcade experience in Delaware.','[\"Tapper\", \"Ms. Pac-Man\", \"Galaga\", \"Tron\", \"Donkey Kong\"]',1,0,'2026-04-25 04:05:35','2026-04-25 04:06:24'),(60005,'vince-s-sports-center','Vince\'s Sports Center','New Castle','Newark','DE','14 Gender Rd, Newark, DE 19713',39.664376,-75.720374,'302-738-4859','https://www.vincessports.com','All Ages','Arcade','Sun–Thu 10am–9pm · Fri–Sat 10am–10pm · Par-3 course 8:30am to dusk',0,1,0,NULL,'18-acre family sports complex (est. 1981) with a 50+ machine token-operated arcade plus dual mini-golf courses and batting cages. Primary Newark-area arcade destination.','[\"Donkey Kong\", \"Ms. Pac-Man\", \"Centipede\", \"Galaga\", \"Star Wars Pinball (Stern)\", \"Jurassic Park\", \"~50 total machines\"]',1,0,'2026-04-25 04:05:36','2026-04-25 04:06:24'),(60006,'shore-fun-family-fun-center','Shore Fun Family Fun Center','Sussex','Bethany Beach','DE','108 Garfield Pkwy, Bethany Beach, DE 19930',38.538161,-75.055780,'302-402-3077','https://www.shorefunbethany.com','All Ages','Arcade','Seasonal — daily in summer; reduced off-season hours (see website/Facebook)',0,1,0,NULL,'Standalone family arcade just off the Bethany Beach boardwalk marketed explicitly around pinball, skee-ball, and arcade games — not pure ticket farming. Primary arcade hub for the Bethany/Fenwick shore stretch.','[\"Pinball machines\", \"Skee-Ball\", \"Air Hockey\", \"mix of classic and modern arcade titles (lineup rotates)\"]',1,0,'2026-04-25 04:05:36','2026-04-25 04:06:24'),(60007,'captain-s-quarters-arcade','Captain\'s Quarters Arcade','Sussex','Millville','DE','35291 Atlantic Ave, Millville, DE 19967',38.549923,-75.119328,'302-537-1329','https://www.captainsquartersde.com','All Ages','Arcade','Open 362 days/year · typically 10am–9pm or later (see website)',0,1,0,NULL,'Year-round indoor arcade at the Millville Boardwalk — confirmed via Bethany-Fenwick Chamber (362 days/year). Combined with go-karts and ice cream. Major family arcade anchor for the Bethany/Fenwick shore corridor.','[\"Deadpool\", \"Iron Maiden\", \"Godzilla (Stern)\", \"multiple rows of modern video and redemption cabinets\", \"Air Hockey\", \"skill games\"]',1,0,'2026-04-25 04:05:37','2026-04-25 04:06:24'),(60008,'zelky-s-beach-arcade-south','Zelky\'s Beach Arcade – South','Sussex','Rehoboth Beach','DE','115 S Boardwalk, Rehoboth Beach, DE 19971',38.715130,-75.076126,'302-227-2511','https://zelkys.com','All Ages','Arcade','Daily 10am–12am in season (~April–October) · reduced off-season (see website)',0,1,0,NULL,'Widely respected as having the best-maintained machines on the East Coast. The enthusiast\'s choice among Zelky\'s locations. Family-run Rehoboth boardwalk institution for 25+ years.','[\"Twilight Zone\", \"Addams Family\", \"Medieval Madness\", \"Black Knight 2000\", \"Whirlwind\", \"rare Japanese rhythm games\"]',1,0,'2026-04-25 04:05:38','2026-04-25 04:06:25'),(60009,'pinball-gallery','Pinball Gallery','Chester','Berwyn','PA','810 Lancaster Ave, Malvern, PA 19355',40.045540,-75.445762,'484-690-3000','https://pinballgallery.net','All Ages','Pinball Lounge','Mon–Thu 3pm–10pm · Fri 3pm–11pm · Sat 10am–11pm',0,1,1,NULL,'THE primary out-of-state anchor for DE players (~30 miles from Wilmington). One of the largest curated pinball lineups on the East Coast on free-play admission. Major IFPA tournament host. 50/50 split of pins and classic arcade cabs.','[\"Jaws\", \"Labyrinth\", \"Addams Family\", \"DDR\", \"TMNT\", \"X-Men\", \"The Simpsons\", \"100+ total machines\"]',1,0,'2026-04-25 04:05:39','2026-04-25 04:06:25'),(60010,'dave-buster-s-wilmington','Dave & Buster\'s – Wilmington','New Castle','Wilmington','DE','1324 Justison St, Wilmington, DE 19801',39.727828,-75.563470,'302-384-5266','https://www.daveandbusters.com/us/en/about/locations/wilmington','All Ages','Arcade','Daily 11am–12am (Fri–Sat til 1am)',1,0,0,NULL,'National chain FEC in Wilmington\'s Riverfront. Included for regional completeness — not a curated retro spot, but the largest game floor in the state.','[\"Massive modern arcade floor with 200+ games including VR\", \"racing sims\", \"and some retro titles\"]',1,0,'2026-04-25 04:18:44','2026-04-25 04:18:44'),(60011,'bryan-s-bowling-center','Bryan\'s Bowling Center','Sussex','Laurel','DE','1103 S Central Ave, Laurel, DE 19956',38.548621,-75.568015,'302-875-7400','https://bryansbowling.com','All Ages','Arcade','Daily 10am–10pm',0,0,0,NULL,'Reliable southern Delaware stop that maintains a mix of legacy arcade machines and modern favorites alongside bowling.','[\"Arcade Classics\", \"Racing Games\"]',1,0,'2026-04-25 04:21:13','2026-04-25 04:21:13'),(60012,'mid-county-lanes','Mid County Lanes','New Castle','Middletown','DE','875 N Broad St, Middletown, DE 19709',39.460948,-75.718129,'302-378-0677','https://midcountylanes.com','All Ages','Arcade','Daily 10am–11pm',0,0,0,NULL,'Retains a dedicated classic arcade room honoring the 90s fighting game era. One of the few venues in lower Delaware with a committed retro arcade corner.','[\"Killer Instinct\", \"Street Fighter II\", \"Tekken\", \"Neo Geo MVS\"]',1,0,'2026-04-25 04:23:01','2026-04-25 04:23:01'),(60013,'lefty-s-alley-eats-newark','Lefty\'s Alley & Eats – Newark','New Castle','Newark','DE','301 College Sq, Newark, DE 19711',39.679672,-75.733697,'302-864-6001','https://iloveleftys.com/newark/','All Ages','Arcade','See website for current hours',1,1,0,NULL,'All-in-one venue with 7,000 sq. ft. arcade floor alongside 16 tenpin lanes, 4 duckpin lanes, Topgolf Swing Suites, digital axe throwing, and a live entertainment stage.','[\"Large modern arcade mix including pinball; marketed as Best Pinball Arcade Games in Newark\", \"DE\"]',1,0,'2026-04-25 04:24:44','2026-04-25 04:24:44'),(60014,'lefty-s-alley-eats-lewes','Lefty\'s Alley & Eats – Lewes','Sussex','Lewes','DE','36450 Plaza Blvd, Lewes, DE 19958',38.742695,-75.153156,'302-864-6000','https://iloveleftys.com','All Ages','Arcade','Daily 11am–10pm (Fri–Sat til 12am)',1,1,0,NULL,'Upscale bowling and entertainment center with a thoughtfully curated arcade floor. Arcade is a major identity pillar — not an afterthought.','[\"Rick & Morty Pinball\", \"Pac-Man Battle Royale\", \"Halo\", \"mix of classic and modern titles\"]',1,0,'2026-04-25 04:25:08','2026-04-25 04:25:08'),(60015,'main-event-newark','Main Event – Newark','New Castle','New Castle','DE','2900 Fashion Center Blvd, Newark, DE 19702',39.670876,-75.645601,'302-722-9466','https://www.mainevent.com/locations/delaware/newark/','All Ages','Arcade','Daily 11am–12am (Fri–Sat til 1:30am)',1,0,0,NULL,'Major regional arcade floor with high game volume. Note: Chain FEC — heavily modern/ticket-focused, not a curated retro spot.','[\"Asphalt 9\", \"Jurassic Park\", \"Space Invaders Frenzy\", \"100+ modern and some retro arcade games\"]',1,0,'2026-04-25 04:25:55','2026-04-25 04:25:55'),(60016,'funtivity-arcade-newark','Funtivity Arcade – Newark','New Castle','Newark','DE','141 E Main St, Newark, DE 19711',39.683225,-75.747279,'','https://www.funtivityarcade.com','All Ages','Arcade','Afternoons–late evening daily (see website)',0,0,0,NULL,'Standalone dedicated arcade on Newark\'s Main Street with a sizable game floor and private party options. One of the few pure arcades in this college town.','[\"Large mix of modern video\", \"ticket\", \"and skill games (specific titles not listed)\"]',1,0,'2026-04-25 04:27:28','2026-04-25 04:27:28'),(60017,'funtivity-arcade-wilmington','Funtivity Arcade – Wilmington','Delaware','Media','PA','1007 N Orange St, Wilmington, DE 19801',39.930320,-75.394410,'302-502-3070','https://www.funtivityarcade.com','All Ages','Arcade','Mon–Thu 12pm–9pm · Fri 12pm–10pm · Sat 11am–10pm · Sun 11am–8pm',0,0,0,NULL,'One of the few standalone dedicated arcades in downtown Wilmington. Focused game floor with party packages.','[\"Modern video and redemption arcade lineup (specific titles not consistently listed)\"]',1,0,'2026-04-25 04:27:55','2026-04-25 04:27:55'),(60018,'zelky-s-beach-arcade-north','Zelky\'s Beach Arcade – North','Sussex','Rehoboth Beach','DE','5 N Boardwalk, Rehoboth Beach, DE 19971',38.717035,-75.076242,'302-227-1040','https://zelkys.com','All Ages','Arcade','Daily 10am–11pm (Seasonal: ~April–October)',0,0,0,NULL,'Massive boardwalk facility focusing on modern spectacle and large-scale interactive games. Part of the long-standing Zelky\'s family-run boardwalk operation.','[\"Mario Kart Arcade GP\", \"Halo: Fireteam Raven\", \"Skee-Ball\", \"modern video mix\"]',1,0,'2026-04-25 04:29:30','2026-04-25 04:29:30'),(60019,'zelky-s-rooftop-terrace-mini-golf-arcade','Zelky\'s Rooftop Terrace Mini-Golf & Arcade','Sussex','Rehoboth Beach','DE','113 S Boardwalk, Rehoboth Beach, DE 19971',38.715224,-75.076147,'302-227-1044','https://zelkys.com/our-locations/','All Ages','Arcade','Daily in summer — seasonal hours (see website)',0,0,0,NULL,'Rooftop mini-golf with its own dedicated arcade game room cluster directly above Zelky\'s South. Separate floor and entrance — qualifies as a mini-golf + arcade complex on the Rehoboth boardwalk.','[\"Cluster of arcade and redemption games supporting rooftop mini-golf (titles rotate seasonally)\"]',1,0,'2026-04-25 04:29:48','2026-04-25 04:29:48'),(60020,'zelky-s-tanger-outlets-bayside','Zelky\'s – Tanger Outlets Bayside','Sussex','Rehoboth Beach','DE','36706 Bayside Outlet Dr, Suite 470, Rehoboth Beach, DE 19971',38.714716,-75.110684,'302-227-1043','https://zelkys.com','All Ages','Arcade','See website for current hours',0,0,0,NULL,'Extension of the Zelky\'s boardwalk brand into Tanger Outlets. More FEC-like than the boardwalk sites but part of the same long-standing family operation.','[\"Contemporary arcade mix (specific titles not listed)\"]',1,0,'2026-04-25 04:29:58','2026-04-25 04:29:58');
/*!40000 ALTER TABLE `venues` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-12  0:09:14
