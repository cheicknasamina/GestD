-- CreateTable
CREATE TABLE `commandes` (
    `id` VARCHAR(191) NOT NULL,
    `delegue_id` VARCHAR(191) NOT NULL,
    `produit_id` VARCHAR(191) NOT NULL,
    `etablissement_sante` VARCHAR(191) NOT NULL,
    `nom_distributeur` VARCHAR(191) NOT NULL,
    `nombre_boites` INTEGER NOT NULL,
    `prix_total` DECIMAL(10, 2) NOT NULL,
    `statut` VARCHAR(191) NOT NULL DEFAULT 'EN_ATTENTE',
    `date_creation` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `date_modification` DATETIME(3) NOT NULL,

    INDEX `commandes_delegue_id_idx`(`delegue_id`),
    INDEX `commandes_produit_id_idx`(`produit_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `commandes` ADD CONSTRAINT `commandes_delegue_id_fkey` FOREIGN KEY (`delegue_id`) REFERENCES `utilisateurs`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `commandes` ADD CONSTRAINT `commandes_produit_id_fkey` FOREIGN KEY (`produit_id`) REFERENCES `produits`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
