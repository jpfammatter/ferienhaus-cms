-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `username` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `User_username_key`(`username`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PageContent` (
    `id` VARCHAR(191) NOT NULL,
    `locale` VARCHAR(191) NOT NULL,
    `content` JSON NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `PageContent_locale_key`(`locale`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Booking` (
    `id` VARCHAR(191) NOT NULL,
    `firstName` VARCHAR(191) NOT NULL,
    `lastName` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NULL,
    `checkIn` DATETIME(3) NOT NULL,
    `checkOut` DATETIME(3) NOT NULL,
    `guests` INTEGER NOT NULL,
    `totalPrice` DOUBLE NOT NULL,
    `status` ENUM('PENDING', 'CONFIRMED', 'CANCELLED', 'CONFLICT') NOT NULL DEFAULT 'PENDING',
    `message` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `platformId` VARCHAR(191) NULL,
    `externalId` VARCHAR(191) NULL,
    `platformName` VARCHAR(191) NULL,

    UNIQUE INDEX `Booking_platformId_externalId_key`(`platformId`, `externalId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Platform` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `credentials` JSON NOT NULL,
    `listingId` VARCHAR(191) NULL,
    `lastSyncAt` DATETIME(3) NULL,
    `syncStatus` ENUM('IDLE', 'RUNNING', 'SUCCESS', 'FAILED') NOT NULL DEFAULT 'IDLE',
    `autoSync` BOOLEAN NOT NULL DEFAULT true,
    `syncIntervalMin` INTEGER NOT NULL DEFAULT 15,
    `syncContent` BOOLEAN NOT NULL DEFAULT true,
    `syncAvailability` BOOLEAN NOT NULL DEFAULT true,
    `syncPricing` BOOLEAN NOT NULL DEFAULT true,
    `syncBookings` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Platform_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SyncLog` (
    `id` VARCHAR(191) NOT NULL,
    `platformId` VARCHAR(191) NOT NULL,
    `type` ENUM('PUSH_CONTENT', 'PUSH_AVAILABILITY', 'PUSH_PRICING', 'PULL_BOOKINGS', 'TEST_CONNECTION') NOT NULL,
    `status` ENUM('IDLE', 'RUNNING', 'SUCCESS', 'FAILED') NOT NULL,
    `message` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `SyncLog_platformId_createdAt_idx`(`platformId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ListingData` (
    `id` VARCHAR(191) NOT NULL,
    `locale` VARCHAR(191) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `description` TEXT NOT NULL,
    `amenities` JSON NOT NULL,
    `houseRules` TEXT NULL,
    `images` JSON NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ListingData_locale_key`(`locale`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PricingConfig` (
    `id` VARCHAR(191) NOT NULL DEFAULT 'singleton',
    `basePrice` DOUBLE NOT NULL DEFAULT 150,
    `cleaningFee` DOUBLE NOT NULL DEFAULT 80,
    `extraGuestFee` DOUBLE NOT NULL DEFAULT 10,
    `extraGuestAfter` INTEGER NOT NULL DEFAULT 4,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'CHF',
    `minStay` INTEGER NOT NULL DEFAULT 1,
    `seasonalPrices` JSON NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Invoice` (
    `id` VARCHAR(191) NOT NULL,
    `bookingId` VARCHAR(191) NOT NULL,
    `invoiceNumber` VARCHAR(191) NOT NULL,
    `issuedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `pdfUrl` VARCHAR(191) NULL,

    UNIQUE INDEX `Invoice_invoiceNumber_key`(`invoiceNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Settings` (
    `id` VARCHAR(191) NOT NULL DEFAULT 'singleton',
    `siteName` VARCHAR(191) NOT NULL DEFAULT 'Ferienhaus',
    `siteSubtitle` VARCHAR(191) NOT NULL DEFAULT '',
    `pricePerNight` DOUBLE NOT NULL DEFAULT 150,
    `cleaningFee` DOUBLE NOT NULL DEFAULT 80,
    `extraPerPerson` DOUBLE NOT NULL DEFAULT 10,
    `minNights` INTEGER NOT NULL DEFAULT 1,
    `maxGuests` INTEGER NOT NULL DEFAULT 6,
    `bookingMode` ENUM('FLEXIBLE', 'WEEKLY') NOT NULL DEFAULT 'FLEXIBLE',
    `weeklyCheckInDay` INTEGER NOT NULL DEFAULT 6,
    `contactEmail` VARCHAR(191) NOT NULL DEFAULT '',
    `contactPhone` VARCHAR(191) NOT NULL DEFAULT '',
    `ownerName` VARCHAR(191) NOT NULL DEFAULT '',
    `ownerStreet` VARCHAR(191) NOT NULL DEFAULT '',
    `ownerZip` VARCHAR(191) NOT NULL DEFAULT '',
    `ownerCity` VARCHAR(191) NOT NULL DEFAULT '',
    `ownerCountry` VARCHAR(191) NOT NULL DEFAULT 'CH',
    `iban` VARCHAR(191) NOT NULL DEFAULT '',
    `paymentDueDays` INTEGER NOT NULL DEFAULT 14,
    `primaryColor` VARCHAR(191) NOT NULL DEFAULT 'oklch(0.205 0 0)',
    `accentColor` VARCHAR(191) NOT NULL DEFAULT 'oklch(0.97 0 0)',
    `borderRadius` VARCHAR(191) NOT NULL DEFAULT '0.625rem',
    `fontFamily` VARCHAR(191) NOT NULL DEFAULT 'Geist',
    `headerLogoText` VARCHAR(191) NOT NULL DEFAULT '',
    `headerCtaLabel` VARCHAR(191) NOT NULL DEFAULT 'Buchen',
    `headerCtaLink` VARCHAR(191) NOT NULL DEFAULT '#buchung',
    `footerDescription` VARCHAR(2000) NOT NULL DEFAULT '',
    `footerCopyright` VARCHAR(191) NOT NULL DEFAULT '',
    `channelsEnabled` BOOLEAN NOT NULL DEFAULT false,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MediaAsset` (
    `id` VARCHAR(191) NOT NULL,
    `filename` VARCHAR(255) NOT NULL,
    `url` VARCHAR(191) NOT NULL,
    `mimeType` VARCHAR(191) NOT NULL,
    `size` INTEGER NOT NULL,
    `width` INTEGER NULL,
    `height` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_platformId_fkey` FOREIGN KEY (`platformId`) REFERENCES `Platform`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SyncLog` ADD CONSTRAINT `SyncLog_platformId_fkey` FOREIGN KEY (`platformId`) REFERENCES `Platform`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Invoice` ADD CONSTRAINT `Invoice_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

