import type { Language, LocalizedSiteContent, SiteSettings } from '../types.ts';

export interface UiTranslations {
  nav: {
    about: string;
    featured: string;
    gallery: string;
    visit: string;
    fullMenu: string;
    backHome: string;
    home: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    locationLabel: string;
    phoneLabel: string;
    serviceSummary: string;
    priceRangeLabel: string;
    cashOnly: string;
    kitchenServiceLabel: string;
    kitchenServiceValue: string;
    kitchenServiceSub: string;
    reservedHeroLabel: string;
    reservedHeroHint: string;
  };
  about: {
    reservedSlotHint: string;
    practicalEyebrow: string;
    practicalHeading: string;
    practicalSub: string;
  };
  featured: {
    emptyTitle: string;
    emptySub: string;
  };
  gallery: {
    photographSingular: string;
    photographPlural: string;
    clickToExpand: string;
    reservedGallerySlot: string;
    moreFromPrefix: string;
    photoSingular: string;
    photoPlural: string;
    viewPhoto: string;
    showMorePhotos: string;
    hideMorePhotos: string;
  };
  fullMenu: {
    searchPlaceholder: string;
    searchAria: string;
    clearSearch: string;
    allCategories: string;
    subcategoryLabel: string;
    allSubcategories: string;
    noMatchesTitle: string;
    noMatchesSub: string;
  };
  footer: {
    openingHours: string;
    navigation: string;
    closed: string;
    instagram: string;
    admin: string;
  };
  days: Record<string, string>;
  hours: {
    unavailable: string;
    openNow: string;
    closesAt: string;
    algiersTime: string;
    closedRightNow: string;
    opensTodayAt: string;
    closedForNight: string;
    closedOnDay: string;
    opensTomorrowAt: string;
    opensDayAt: string;
    currentlyClosed: string;
    checkSchedule: string;
  };
  lightbox: {
    close: string;
    prev: string;
    next: string;
  };
  app: {
    loading: string;
    unableToLoad: string;
    retry: string;
    previewBanner: string;
    returnToAdmin: string;
    discardPreview: string;
  };
  adminLogin: {
    returnTo: string;
    adminSuffix: string;
    loginSubtitle: string;
    setupSubtitle: string;
    passwordLabel: string;
    createPasswordLabel: string;
    passwordPlaceholder: string;
    createPasswordPlaceholder: string;
    passwordRequired: string;
    passwordMinLength: string;
    showPassword: string;
    hidePassword: string;
    signInBtn: string;
    createAndEnter: string;
    signingIn: string;
    authorizedNote: string;
    checkingSession: string;
    loginFailed: string;
  };
  admin: {
    ownerDashboard: string;
    viewWebsite: string;
    signOut: string;
    tabs: {
      general: string;
      decorative: string;
      menu: string;
      gallery: string;
      design: string;
      password: string;
    };
    general: {
      title: string;
      subtitle: string;
      saveAll: string;
      saving: string;
      savedMsg: string;
      businessInfoTitle: string;
      businessName: string;
      logoLabel: string;
      logoHint: string;
      uploadLogo: string;
      replaceLogo: string;
      removeLogo: string;
      restoreOfficialLogo: string;
      uploadingLogo: string;
      phone: string;
      address: string;
      locationLine: string;
      instagramUrl: string;
      priceRange: string;
      openingHoursTitle: string;
      open: string;
      closed: string;
      from: string;
      to: string;
      contentCopyTitle: string;
      editingLangNotice: string;
      langEnglish: string;
      langFrench: string;
      langArabic: string;
      heroEyebrow: string;
      heroTitle: string;
      heroIntro: string;
      heroPrimaryBtn: string;
      heroSecondaryBtn: string;
      aboutSubheading: string;
      aboutHeading: string;
      aboutText: string;
      featuredSubheading: string;
      featuredHeading: string;
      featuredBtn: string;
      gallerySubheading: string;
      galleryHeading: string;
      fullMenuHeading: string;
      fullMenuSubheading: string;
      footerTagline: string;
      sectionOrderTitle: string;
      visible: string;
      hidden: string;
      featuresTitle: string;
      addGroup: string;
      itemsPerLine: string;
      reviewsTitle: string;
      reviewsSub: string;
      addHighlight: string;
      sectionLabels: {
        about: string;
        features: string;
        featured: string;
        reviews: string;
        gallery: string;
      };
    };
    decorative: {
      title: string;
      subtitle: string;
      clearAllPrompt: string;
      confirmClear: string;
      cancel: string;
      clearAllBtn: string;
      addSlotLabel: string;
      addSlotPlaceholder: string;
      sectionLabel: string;
      addSlotBtn: string;
      secHero: string;
      secAbout: string;
      secGallery: string;
      secExtra: string;
      coreSlot: string;
      customSlot: string;
      previewUnsaved: string;
      emptySlot: string;
      optionalCaption: string;
      captionPlaceholder: string;
      chooseReplacement: string;
      chooseImage: string;
      cancelPreview: string;
      publish: string;
      publishing: string;
      deleteImage: string;
      removeSlot: string;
    };
    menu: {
      title: string;
      subtitle: string;
      previewFullMenu: string;
      addProduct: string;
      categoriesTitle: string;
      newCatPlaceholder: string;
      newCatDescPlaceholder: string;
      addCategory: string;
      save: string;
      cancel: string;
      delete: string;
      no: string;
      editProductTitle: string;
      newProductTitle: string;
      productName: string;
      category: string;
      subcategoryOptional: string;
      subcategoryPlaceholder: string;
      descriptionOptional: string;
      descriptionPlaceholder: string;
      optionsNoteOptional: string;
      optionsNotePlaceholder: string;
      pricesLabel: string;
      addPriceOption: string;
      sizePlaceholder: string;
      pricePlaceholder: string;
      notePlaceholder: string;
      productImageTitle: string;
      productImageHint: string;
      replaceImage: string;
      uploadImage: string;
      removeImage: string;
      featuredToggle: string;
      saveProduct: string;
      createProduct: string;
      saving: string;
      productsCount: string;
      all: string;
      featuredBadge: string;
      featureBtn: string;
      editBtn: string;
      deleteBtn: string;
    };
    gallery: {
      title: string;
      subtitle: string;
      deleteAllPrompt: string;
      confirmDeleteAll: string;
      cancel: string;
      deleteAllBtn: string;
      uploadTitle: string;
      selectPhoto: string;
      optionalCaption: string;
      addToGallery: string;
      uploading: string;
      emptyTitle: string;
      emptySub: string;
      replace: string;
    };
    design: {
      title: string;
      subtitle: string;
      previewOnSite: string;
      saveColorScheme: string;
      saving: string;
      resetSection: string;
      livePreviewTitle: string;
      liveSiteNotice: string;
      currentColor: string;
      unsavedBadge: string;
      savedBadge: string;
      galleryEmptyPreview: string;
      previewSampleHeading: string;
      previewSampleBody: string;
      primaryBtnSample: string;
      secondaryBtnSample: string;
      sections: Record<'hero' | 'about' | 'featured' | 'gallery' | 'fullMenu' | 'footer', { label: string; desc: string }>;
      fields: Record<'bg' | 'text' | 'accent' | 'buttonBg' | 'buttonText' | 'cardBg' | 'border', string>;
    };
    password: {
      title: string;
      subtitle: string;
      changeSectionTitle: string;
      changeSectionDesc: string;
      currentPasswordLabel: string;
      newPasswordLabel: string;
      confirmPasswordLabel: string;
      showBtn: string;
      hideBtn: string;
      updatePasswordBtn: string;
      updatingBtn: string;
      changedSuccess: string;
      changeFailed: string;
      minLengthError: string;
      mismatchError: string;
      envManagedNotice: string;
      sessionSectionTitle: string;
      storageNotice: string;
      signOutBtn: string;
    };
  };
}

export const UI_TRANSLATIONS: Record<Language, UiTranslations> = {
  en: {
    nav: {
      about: 'About',
      featured: 'Featured',
      gallery: 'Gallery',
      visit: 'Visit',
      fullMenu: 'Full Menu',
      backHome: 'Back Home',
      home: 'Home',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    hero: {
      locationLabel: 'Location',
      phoneLabel: 'Phone',
      serviceSummary: 'Dine-in · Takeaway · Delivery',
      priceRangeLabel: 'Price Range',
      cashOnly: 'Cash only',
      kitchenServiceLabel: 'Kitchen & Service',
      kitchenServiceValue: 'Signature Bowls & Wings',
      kitchenServiceSub: 'Vegan & Vegetarian options',
      reservedHeroLabel: 'Homepage Photograph',
      reservedHeroHint: 'Reserved image slot. The owner can upload or replace this photograph from the admin dashboard.',
    },
    about: {
      reservedSlotHint: 'Reserved slot · Upload via admin dashboard',
      practicalEyebrow: 'Practical Details',
      practicalHeading: 'Services, offerings & amenities',
      practicalSub: 'Everything available on-site in Dély Ibrahim',
    },
    featured: {
      emptyTitle: 'No featured dishes selected yet',
      emptySub: 'Select featured products in the admin dashboard or explore the complete menu.',
    },
    gallery: {
      photographSingular: 'photograph',
      photographPlural: 'photographs',
      clickToExpand: 'Click any photo to expand',
      reservedGallerySlot: 'Reserved gallery slot',
      moreFromPrefix: 'More from',
      photoSingular: 'photo',
      photoPlural: 'photos',
      viewPhoto: 'View photo',
      showMorePhotos: 'Show more photos',
      hideMorePhotos: 'Hide extra photos',
    },
    fullMenu: {
      searchPlaceholder: 'Search dishes...',
      searchAria: 'Search menu dishes',
      clearSearch: 'Clear search',
      allCategories: 'All Categories',
      subcategoryLabel: 'Subcategory:',
      allSubcategories: 'All',
      noMatchesTitle: 'No matching dishes found',
      noMatchesSub: 'Try clearing your search or selecting another category.',
    },
    footer: {
      openingHours: 'Opening Hours',
      navigation: 'Navigation',
      closed: 'Closed',
      instagram: 'Instagram',
      admin: 'Admin',
    },
    days: {
      Monday: 'Monday',
      Tuesday: 'Tuesday',
      Wednesday: 'Wednesday',
      Thursday: 'Thursday',
      Friday: 'Friday',
      Saturday: 'Saturday',
      Sunday: 'Sunday',
    },
    hours: {
      unavailable: 'Hours unavailable',
      openNow: 'Open now',
      closesAt: 'Closes at',
      algiersTime: 'Algiers time',
      closedRightNow: 'Closed right now',
      opensTodayAt: 'Opens today at',
      closedForNight: 'Closed for the night',
      closedOnDay: 'Closed on',
      opensTomorrowAt: 'Opens tomorrow at',
      opensDayAt: 'Opens',
      currentlyClosed: 'Currently closed',
      checkSchedule: 'Check weekly schedule below',
    },
    lightbox: {
      close: 'Close image viewer',
      prev: 'Previous image',
      next: 'Next image',
    },
    app: {
      loading: 'Loading menu and website...',
      unableToLoad: "Unable to load Ruspee's Ain Allah",
      retry: 'Retry',
      previewBanner: 'Live Design Preview Active — Unsaved color changes are shown below.',
      returnToAdmin: 'Return to Admin',
      discardPreview: 'Discard Preview',
    },
    adminLogin: {
      returnTo: 'Return to',
      adminSuffix: 'Admin',
      loginSubtitle: 'Enter your admin password to manage content, menu, images, and design.',
      setupSubtitle: 'Set your admin password to unlock and manage the dashboard.',
      passwordLabel: 'Password',
      createPasswordLabel: 'New Admin Password',
      passwordPlaceholder: 'Enter password',
      createPasswordPlaceholder: 'Choose a password (min. 8 characters)',
      passwordRequired: 'Please enter your password.',
      passwordMinLength: 'Password must be at least 8 characters.',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      signInBtn: 'Enter Dashboard',
      createAndEnter: 'Set Password & Enter Dashboard',
      signingIn: 'Verifying...',
      authorizedNote: 'Protected with server-side scrypt password hashing · Website settings, menu, and colors are saved in the database.',
      checkingSession: 'Checking admin access...',
      loginFailed: 'Incorrect password. Please try again.',
    },
    admin: {
      ownerDashboard: 'Owner Dashboard',
      viewWebsite: 'View Website',
      signOut: 'Sign Out',
      tabs: {
        general: 'General & Content',
        decorative: 'Decorative Images',
        menu: 'Menu Manager',
        gallery: 'Gallery Photos',
        design: 'Design & Colors',
        password: 'Security & Access',
      },
      general: {
        title: 'General Settings & Content',
        subtitle: 'Edit business info, opening hours, visible copy in all languages, services, and section layout.',
        saveAll: 'Save All Changes',
        saving: 'Saving...',
        savedMsg: 'Website settings, content, and layout saved.',
        businessInfoTitle: 'Business & Contact Information',
        businessName: 'Business Name',
        logoLabel: 'Official Restaurant Logo',
        logoHint: 'Displayed as the main brand identity in the header, footer, and admin views without modification.',
        uploadLogo: 'Upload Official Logo',
        replaceLogo: 'Replace Logo',
        removeLogo: 'Remove Logo',
        restoreOfficialLogo: 'Use Official Logo',
        uploadingLogo: 'Uploading logo...',
        phone: 'Phone Number',
        address: 'Address',
        locationLine: 'City & Postal Location',
        instagramUrl: 'Instagram URL',
        priceRange: 'Price Range',
        openingHoursTitle: 'Opening Hours',
        open: 'Open',
        closed: 'Closed',
        from: 'From',
        to: 'To',
        contentCopyTitle: 'Website Headings, Descriptions & Buttons',
        editingLangNotice: 'Edit website copy for:',
        langEnglish: 'English',
        langFrench: 'Français',
        langArabic: 'العربية',
        heroEyebrow: 'Hero Location Eyebrow',
        heroTitle: 'Hero Headline',
        heroIntro: 'Hero Introductory Text',
        heroPrimaryBtn: 'Hero Primary Button Text',
        heroSecondaryBtn: 'Hero Secondary Button Text',
        aboutSubheading: 'About Section Label',
        aboutHeading: 'About Section Heading',
        aboutText: 'About Section Text',
        featuredSubheading: 'Featured Menu Label',
        featuredHeading: 'Featured Menu Heading',
        featuredBtn: 'Full Menu Button Text',
        gallerySubheading: 'Gallery Label',
        galleryHeading: 'Gallery Heading',
        fullMenuHeading: 'Full Menu Page Title',
        fullMenuSubheading: 'Full Menu Page Subtitle',
        footerTagline: 'Footer Tagline',
        sectionOrderTitle: 'Homepage Section Order & Visibility',
        visible: 'Visible',
        hidden: 'Hidden',
        featuresTitle: 'Services, Offerings & Amenities',
        addGroup: 'Add Group',
        itemsPerLine: 'Items (one per line)',
        reviewsTitle: 'Guest Impressions Highlights',
        reviewsSub: 'Summary themes reflected in guest feedback.',
        addHighlight: 'Add Highlight',
        sectionLabels: {
          about: "About Ruspee's Ain Allah",
          features: 'Services, Offerings & Amenities',
          featured: 'Featured Menu',
          reviews: 'Guest Impressions',
          gallery: 'Gallery',
        },
      },
      decorative: {
        title: 'Decorative Website Images',
        subtitle: 'Independent decorative slots (1 Hero, 2 About, 4 Gallery, plus optional 8th+ slots). Completely separate from menu product images.',
        clearAllPrompt: 'Clear all 4+ decorative gallery slots?',
        confirmClear: 'Confirm Clear',
        cancel: 'Cancel',
        clearAllBtn: 'Delete All Decorative Gallery Images',
        addSlotLabel: 'Add 8th+ Decorative Slot Label',
        addSlotPlaceholder: 'e.g., Gallery Frame 5 or Terrace Photo',
        sectionLabel: 'Section',
        addSlotBtn: 'Add Slot',
        secHero: 'Homepage / Hero Section (Slot 1)',
        secAbout: 'About Section (2 Slots)',
        secGallery: 'Gallery Decorative Frames (4+ Slots)',
        secExtra: 'Additional Decorative Slots',
        coreSlot: 'Core Slot',
        customSlot: 'Custom Slot',
        previewUnsaved: 'Preview (Unsaved)',
        emptySlot: 'Empty slot',
        optionalCaption: 'Optional Caption',
        captionPlaceholder: 'Optional photo caption',
        chooseReplacement: 'Choose Replacement',
        chooseImage: 'Choose Image',
        cancelPreview: 'Cancel Preview',
        publish: 'Publish',
        publishing: 'Publishing...',
        deleteImage: 'Delete Image',
        removeSlot: 'Remove Slot',
      },
      menu: {
        title: 'Menu Management',
        subtitle: 'Manage categories, products, prices, featured homepage selection, and independent product photographs.',
        previewFullMenu: 'Preview Full Menu',
        addProduct: 'Add Product',
        categoriesTitle: 'Categories',
        newCatPlaceholder: 'New category name',
        newCatDescPlaceholder: 'Optional description',
        addCategory: 'Add Category',
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        no: 'No',
        editProductTitle: 'Edit Product',
        newProductTitle: 'New Menu Product',
        productName: 'Product Name',
        category: 'Category',
        subcategoryOptional: 'Subcategory (Optional)',
        subcategoryPlaceholder: 'e.g., RICE ZONE, NOUILLES, WINGS',
        descriptionOptional: 'Description (Optional)',
        descriptionPlaceholder: 'Exact menu description or options',
        optionsNoteOptional: 'Options Note (Optional)',
        optionsNotePlaceholder: 'e.g., 1ER POT OFFERT · LE 2ÈME À 80 DA',
        pricesLabel: 'Prices & Sizes (DA)',
        addPriceOption: 'Add Price Option',
        sizePlaceholder: 'Size or option (e.g., L, XL, 6 PCS)',
        pricePlaceholder: 'Price DA',
        notePlaceholder: 'Optional note (e.g., OFFERT)',
        productImageTitle: 'Optional Product Photograph',
        productImageHint: 'Leave empty to display text-only (no placeholder will appear on the menu).',
        replaceImage: 'Replace Image',
        uploadImage: 'Upload Image',
        removeImage: 'Remove Image',
        featuredToggle: 'Show in Homepage Featured Menu',
        saveProduct: 'Save Product',
        createProduct: 'Create Product',
        saving: 'Saving...',
        productsCount: 'Products',
        all: 'All',
        featuredBadge: 'Featured',
        featureBtn: 'Feature',
        editBtn: 'Edit',
        deleteBtn: 'Delete',
      },
      gallery: {
        title: 'Additional Gallery Photographs',
        subtitle: 'Upload and organize visitor gallery photos independently from decorative slots and menu product images.',
        deleteAllPrompt: 'Delete all gallery photos?',
        confirmDeleteAll: 'Confirm Delete All',
        cancel: 'Cancel',
        deleteAllBtn: 'Delete All Gallery Photographs',
        uploadTitle: 'Upload New Photograph',
        selectPhoto: 'Select Photograph',
        optionalCaption: 'Optional caption',
        addToGallery: 'Add to Gallery',
        uploading: 'Uploading...',
        emptyTitle: 'No additional gallery photographs yet',
        emptySub: 'Upload photographs above to expand the visitor gallery beyond the 4 decorative slots.',
        replace: 'Replace',
      },
      design: {
        title: 'Design & Color Customization',
        subtitle: 'Customize each website section independently with live preview before saving.',
        previewOnSite: 'Preview on Website',
        saveColorScheme: 'Save Color Scheme',
        saving: 'Saving...',
        resetSection: 'Reset Section',
        livePreviewTitle: 'Live Website Preview',
        liveSiteNotice: 'Actual website section — updates instantly as you edit',
        currentColor: 'Current',
        unsavedBadge: 'Unsaved changes',
        savedBadge: 'Saved',
        galleryEmptyPreview: 'No gallery photo uploaded yet — previewing card & accent colors.',
        previewSampleHeading: 'Preview',
        previewSampleBody: 'Preview of background, typography, accent highlights, card surfaces, and primary button contrast.',
        primaryBtnSample: 'Primary Button',
        secondaryBtnSample: 'Secondary Border',
        sections: {
          hero: { label: 'Homepage / Hero & Header', desc: 'Top bar, hero banner, and opening status strip' },
          about: { label: 'About, Services & Highlights', desc: 'About section, features grid, and guest highlights' },
          featured: { label: 'Featured Menu', desc: 'Homepage featured dishes section' },
          gallery: { label: 'Gallery', desc: 'Decorative gallery frames and visitor photographs' },
          fullMenu: { label: 'Full Menu Page', desc: 'Complete menu view with category & subcategory filters' },
          footer: { label: 'Footer & Contact', desc: 'Bottom contact info, opening hours, and navigation' },
        },
        fields: {
          bg: 'Background Color',
          text: 'Text Color',
          accent: 'Accent Color',
          buttonBg: 'Button Color',
          buttonText: 'Button Text Color',
          cardBg: 'Card Background',
          border: 'Border Color',
        },
      },
      password: {
        title: 'Security & Password',
        subtitle: 'Change your admin password and manage your dashboard session.',
        changeSectionTitle: 'Change Admin Password',
        changeSectionDesc: 'Update the single password required to access this Admin Dashboard.',
        currentPasswordLabel: 'Current Password',
        newPasswordLabel: 'New Password',
        confirmPasswordLabel: 'Confirm New Password',
        showBtn: 'Show',
        hideBtn: 'Hide',
        updatePasswordBtn: 'Update Password',
        updatingBtn: 'Updating...',
        changedSuccess: 'Admin password updated successfully.',
        changeFailed: 'Failed to update password.',
        minLengthError: 'New password must be at least 8 characters.',
        mismatchError: 'New password and confirmation do not match.',
        envManagedNotice: 'The admin password is currently set via the ADMIN_PASSWORD environment variable in project settings. Remove or update it there to change the password.',
        sessionSectionTitle: 'Session & Data Storage',
        storageNotice: 'All website settings, colors, menu categories, products, and images are stored on the server and synced live to all devices.',
        signOutBtn: 'Sign Out of Admin',
      },
    },
  },
  fr: {
    nav: {
      about: 'À propos',
      featured: 'Vedettes',
      gallery: 'Galerie',
      visit: 'Visiter',
      fullMenu: 'Menu Complet',
      backHome: 'Accueil',
      home: 'Accueil',
      openMenu: 'Ouvrir le menu',
      closeMenu: 'Fermer le menu',
    },
    hero: {
      locationLabel: 'Adresse',
      phoneLabel: 'Téléphone',
      serviceSummary: 'Sur place · À emporter · Livraison',
      priceRangeLabel: 'Gamme de prix',
      cashOnly: 'Espèces uniquement',
      kitchenServiceLabel: 'Cuisine & Service',
      kitchenServiceValue: 'Bols Signatures & Wings',
      kitchenServiceSub: 'Options véganes & végétariennes',
      reservedHeroLabel: "Photographie d'accueil",
      reservedHeroHint: "Emplacement réservé. Le propriétaire peut ajouter ou remplacer cette image depuis l'espace admin.",
    },
    about: {
      reservedSlotHint: 'Emplacement réservé · Ajouter via le tableau de bord',
      practicalEyebrow: 'Informations pratiques',
      practicalHeading: 'Services, offres & commodités',
      practicalSub: 'Tout ce qui est disponible sur place à Dély Ibrahim',
    },
    featured: {
      emptyTitle: 'Aucun plat vedette sélectionné',
      emptySub: 'Sélectionnez vos plats vedettes dans le tableau de bord ou consultez le menu complet.',
    },
    gallery: {
      photographSingular: 'photographie',
      photographPlural: 'photographies',
      clickToExpand: 'Cliquez sur une photo pour agrandir',
      reservedGallerySlot: 'Emplacement galerie réservé',
      moreFromPrefix: 'Plus de',
      photoSingular: 'photo',
      photoPlural: 'photos',
      viewPhoto: 'Voir la photo',
      showMorePhotos: 'Voir plus de photos',
      hideMorePhotos: 'Masquer les photos',
    },
    fullMenu: {
      searchPlaceholder: 'Rechercher un plat...',
      searchAria: 'Rechercher dans le menu',
      clearSearch: 'Effacer la recherche',
      allCategories: 'Toutes les catégories',
      subcategoryLabel: 'Sous-catégorie :',
      allSubcategories: 'Tout',
      noMatchesTitle: 'Aucun plat correspondant',
      noMatchesSub: 'Essayez de modifier votre recherche ou de choisir une autre catégorie.',
    },
    footer: {
      openingHours: "Horaires d'ouverture",
      navigation: 'Navigation',
      closed: 'Fermé',
      instagram: 'Instagram',
      admin: 'Admin',
    },
    days: {
      Monday: 'Lundi',
      Tuesday: 'Mardi',
      Wednesday: 'Mercredi',
      Thursday: 'Jeudi',
      Friday: 'Vendredi',
      Saturday: 'Samedi',
      Sunday: 'Dimanche',
    },
    hours: {
      unavailable: 'Horaires indisponibles',
      openNow: 'Ouvert maintenant',
      closesAt: 'Ferme à',
      algiersTime: "heure d'Alger",
      closedRightNow: 'Fermé actuellement',
      opensTodayAt: "Ouvre aujourd'hui à",
      closedForNight: 'Fermé pour ce soir',
      closedOnDay: 'Fermé le',
      opensTomorrowAt: 'Ouvre demain à',
      opensDayAt: 'Ouvre',
      currentlyClosed: 'Actuellement fermé',
      checkSchedule: 'Consultez les horaires ci-dessous',
    },
    lightbox: {
      close: 'Fermer la visionneuse',
      prev: 'Image précédente',
      next: 'Image suivante',
    },
    app: {
      loading: 'Chargement du menu et du site...',
      unableToLoad: "Impossible de charger Ruspee's Ain Allah",
      retry: 'Réessayer',
      previewBanner: 'Aperçu en direct actif — Modifications de couleurs non enregistrées.',
      returnToAdmin: "Retour à l'admin",
      discardPreview: "Annuler l'aperçu",
    },
    adminLogin: {
      returnTo: 'Retour à',
      adminSuffix: 'Admin',
      loginSubtitle: 'Entrez votre mot de passe administrateur pour gérer le contenu, le menu, les images et le design.',
      setupSubtitle: 'Définissez votre mot de passe administrateur pour accéder au tableau de bord.',
      passwordLabel: 'Mot de passe',
      createPasswordLabel: 'Nouveau mot de passe admin',
      passwordPlaceholder: 'Entrez le mot de passe',
      createPasswordPlaceholder: 'Choisissez un mot de passe (min. 8 caractères)',
      passwordRequired: 'Veuillez entrer votre mot de passe.',
      passwordMinLength: 'Le mot de passe doit contenir au moins 8 caractères.',
      showPassword: 'Afficher le mot de passe',
      hidePassword: 'Masquer le mot de passe',
      signInBtn: 'Accéder au tableau de bord',
      createAndEnter: 'Définir et accéder',
      signingIn: 'Vérification...',
      authorizedNote: 'Protégé par hachage scrypt côté serveur · Paramètres, menu et couleurs enregistrés dans la base de données.',
      checkingSession: 'Vérification de la session admin...',
      loginFailed: 'Mot de passe incorrect. Veuillez réessayer.',
    },
    admin: {
      ownerDashboard: 'Tableau de bord',
      viewWebsite: 'Voir le site',
      signOut: 'Déconnexion',
      tabs: {
        general: 'Général & Contenu',
        decorative: 'Images Décoratives',
        menu: 'Gestion du Menu',
        gallery: 'Photos Galerie',
        design: 'Design & Couleurs',
        password: 'Sécurité & Accès',
      },
      general: {
        title: 'Paramètres généraux & Contenu',
        subtitle: 'Modifiez les coordonnées, horaires, textes dans chaque langue, services et ordre des sections.',
        saveAll: 'Tout enregistrer',
        saving: 'Enregistrement...',
        savedMsg: 'Paramètres, contenus et mise en page enregistrés.',
        businessInfoTitle: 'Coordonnées & Informations',
        businessName: "Nom de l'établissement",
        logoLabel: 'Logo officiel du restaurant',
        logoHint: "Affiché sans modification comme identité principale dans l'en-tête, le pied de page et l'espace admin.",
        uploadLogo: 'Importer le logo officiel',
        replaceLogo: 'Remplacer le logo',
        removeLogo: 'Supprimer le logo',
        restoreOfficialLogo: 'Logo officiel par défaut',
        uploadingLogo: 'Envoi du logo...',
        phone: 'Téléphone',
        address: 'Adresse',
        locationLine: 'Ville & Code postal',
        instagramUrl: 'Lien Instagram',
        priceRange: 'Gamme de prix',
        openingHoursTitle: "Horaires d'ouverture",
        open: 'Ouvert',
        closed: 'Fermé',
        from: 'De',
        to: 'À',
        contentCopyTitle: 'Titres, Descriptions & Boutons',
        editingLangNotice: 'Modifier les textes du site en :',
        langEnglish: 'English',
        langFrench: 'Français',
        langArabic: 'العربية',
        heroEyebrow: 'Sur-titre Accueil',
        heroTitle: 'Titre Principal',
        heroIntro: "Texte d'introduction",
        heroPrimaryBtn: 'Bouton Principal Accueil',
        heroSecondaryBtn: 'Bouton Secondaire Accueil',
        aboutSubheading: 'Étiquette À propos',
        aboutHeading: 'Titre À propos',
        aboutText: 'Texte À propos',
        featuredSubheading: 'Étiquette Menu Vedette',
        featuredHeading: 'Titre Menu Vedette',
        featuredBtn: 'Texte bouton Menu Complet',
        gallerySubheading: 'Étiquette Galerie',
        galleryHeading: 'Titre Galerie',
        fullMenuHeading: 'Titre Page Menu Complet',
        fullMenuSubheading: 'Sous-titre Page Menu Complet',
        footerTagline: 'Slogan Pied de page',
        sectionOrderTitle: 'Ordre & Visibilité des Sections',
        visible: 'Visible',
        hidden: 'Masquée',
        featuresTitle: 'Services, Offres & Commodités',
        addGroup: 'Ajouter un groupe',
        itemsPerLine: 'Éléments (un par ligne)',
        reviewsTitle: 'Points forts appréciés',
        reviewsSub: 'Thèmes issus des retours clients.',
        addHighlight: 'Ajouter un point fort',
        sectionLabels: {
          about: "À propos de Ruspee's Ain Allah",
          features: 'Services, Offres & Commodités',
          featured: 'Menu Vedette',
          reviews: 'Échos des visiteurs',
          gallery: 'Galerie',
        },
      },
      decorative: {
        title: 'Images Décoratives du Site',
        subtitle: 'Emplacements indépendants (1 Accueil, 2 À propos, 4 Galerie, plus emplacements supplémentaires). Séparés des images de produits.',
        clearAllPrompt: 'Effacer toutes les images décoratives de la galerie ?',
        confirmClear: 'Confirmer',
        cancel: 'Annuler',
        clearAllBtn: 'Supprimer toutes les images décoratives galerie',
        addSlotLabel: 'Nom du nouvel emplacement (8e+)',
        addSlotPlaceholder: 'ex. Cadre Galerie 5 ou Photo Terrasse',
        sectionLabel: 'Section',
        addSlotBtn: 'Ajouter',
        secHero: "Section Accueil / Héro (Emplacement 1)",
        secAbout: 'Section À propos (2 Emplacements)',
        secGallery: 'Cadres Galerie Décoratifs (4+ Emplacements)',
        secExtra: 'Emplacements Décoratifs Supplémentaires',
        coreSlot: 'Emplacement principal',
        customSlot: 'Emplacement ajouté',
        previewUnsaved: 'Aperçu (Non publié)',
        emptySlot: 'Emplacement vide',
        optionalCaption: 'Légende optionnelle',
        captionPlaceholder: 'Légende de la photo',
        chooseReplacement: 'Remplacer',
        chooseImage: 'Choisir une image',
        cancelPreview: "Annuler l'aperçu",
        publish: 'Publier',
        publishing: 'Publication...',
        deleteImage: "Supprimer l'image",
        removeSlot: "Retirer l'emplacement",
      },
      menu: {
        title: 'Gestion du Menu',
        subtitle: 'Gérez les catégories, produits, prix, plats vedettes et photographies de produits indépendantes.',
        previewFullMenu: 'Aperçu Menu Complet',
        addProduct: 'Ajouter un produit',
        categoriesTitle: 'Catégories',
        newCatPlaceholder: 'Nom de la nouvelle catégorie',
        newCatDescPlaceholder: 'Description optionnelle',
        addCategory: 'Ajouter Catégorie',
        save: 'Enregistrer',
        cancel: 'Annuler',
        delete: 'Supprimer',
        no: 'Non',
        editProductTitle: 'Modifier le produit',
        newProductTitle: 'Nouveau produit',
        productName: 'Nom du produit',
        category: 'Catégorie',
        subcategoryOptional: 'Sous-catégorie (Optionnel)',
        subcategoryPlaceholder: 'ex. RICE ZONE, NOUILLES, WINGS',
        descriptionOptional: 'Description (Optionnel)',
        descriptionPlaceholder: 'Description ou options exactes du menu',
        optionsNoteOptional: 'Note options (Optionnel)',
        optionsNotePlaceholder: 'ex. 1ER POT OFFERT · LE 2ÈME À 80 DA',
        pricesLabel: 'Prix & Tailles (DA)',
        addPriceOption: 'Ajouter un tarif',
        sizePlaceholder: 'Taille ou option (ex. L, XL, 6 PCS)',
        pricePlaceholder: 'Prix DA',
        notePlaceholder: 'Note (ex. OFFERT)',
        productImageTitle: 'Photographie du produit (Optionnelle)',
        productImageHint: 'Laissez vide pour afficher uniquement le texte sans cadre vide.',
        replaceImage: "Remplacer l'image",
        uploadImage: 'Importer une image',
        removeImage: "Supprimer l'image",
        featuredToggle: "Afficher dans le Menu Vedette de l'accueil",
        saveProduct: 'Enregistrer le produit',
        createProduct: 'Créer le produit',
        saving: 'Enregistrement...',
        productsCount: 'Produits',
        all: 'Tout',
        featuredBadge: 'Vedette',
        featureBtn: 'Mettre en avant',
        editBtn: 'Modifier',
        deleteBtn: 'Supprimer',
      },
      gallery: {
        title: 'Photos Supplémentaires de la Galerie',
        subtitle: 'Ajoutez et réorganisez les photos visiteurs indépendamment des cadres décoratifs et du menu.',
        deleteAllPrompt: 'Supprimer toutes les photos de la galerie ?',
        confirmDeleteAll: 'Tout supprimer',
        cancel: 'Annuler',
        deleteAllBtn: 'Supprimer toute la galerie',
        uploadTitle: 'Importer une nouvelle photo',
        selectPhoto: 'Sélectionner une photo',
        optionalCaption: 'Légende optionnelle',
        addToGallery: 'Ajouter à la galerie',
        uploading: 'Envoi...',
        emptyTitle: 'Aucune photo supplémentaire pour le moment',
        emptySub: 'Importez des photos ci-dessus pour enrichir la galerie.',
        replace: 'Remplacer',
      },
      design: {
        title: 'Personnalisation des Couleurs',
        subtitle: 'Modifiez chaque section indépendamment avec aperçu en direct avant enregistrement.',
        previewOnSite: 'Aperçu sur le site',
        saveColorScheme: 'Enregistrer les couleurs',
        saving: 'Enregistrement...',
        resetSection: 'Réinitialiser la section',
        livePreviewTitle: 'Aperçu en direct du site',
        liveSiteNotice: 'Section réelle du site — mise à jour instantanée',
        currentColor: 'Actuelle',
        unsavedBadge: 'Non enregistré',
        savedBadge: 'Enregistré',
        galleryEmptyPreview: 'Aucune photo importée — aperçu des couleurs des cartes.',
        previewSampleHeading: 'Aperçu',
        previewSampleBody: 'Aperçu du fond, du texte, de la couleur accent, des cartes et du contraste des boutons.',
        primaryBtnSample: 'Bouton Principal',
        secondaryBtnSample: 'Bordure Secondaire',
        sections: {
          hero: { label: 'Accueil / En-tête', desc: "Barre supérieure, bannière d'accueil et horaires" },
          about: { label: 'À propos, Services & Points forts', desc: 'Section À propos, services et retours clients' },
          featured: { label: 'Menu Vedette', desc: "Section des plats mis en avant sur l'accueil" },
          gallery: { label: 'Galerie', desc: 'Cadres décoratifs et photos visiteurs' },
          fullMenu: { label: 'Page Menu Complet', desc: 'Carte complète avec filtres par catégorie' },
          footer: { label: 'Pied de page & Contact', desc: 'Coordonnées, horaires et navigation' },
        },
        fields: {
          bg: 'Couleur de fond',
          text: 'Couleur du texte',
          accent: "Couleur d'accent",
          buttonBg: 'Couleur du bouton',
          buttonText: 'Texte du bouton',
          cardBg: 'Fond des cartes',
          border: 'Couleur des bordures',
        },
      },
      password: {
        title: 'Sécurité & Mot de passe',
        subtitle: 'Modifiez votre mot de passe administrateur et gérez votre session.',
        changeSectionTitle: 'Modifier le mot de passe',
        changeSectionDesc: "Mettez à jour le mot de passe unique requis pour accéder au tableau de bord.",
        currentPasswordLabel: 'Mot de passe actuel',
        newPasswordLabel: 'Nouveau mot de passe',
        confirmPasswordLabel: 'Confirmer le nouveau mot de passe',
        showBtn: 'Afficher',
        hideBtn: 'Masquer',
        updatePasswordBtn: 'Mettre à jour',
        updatingBtn: 'Mise à jour...',
        changedSuccess: 'Mot de passe administrateur mis à jour avec succès.',
        changeFailed: 'Impossible de modifier le mot de passe.',
        minLengthError: 'Le nouveau mot de passe doit contenir au moins 8 caractères.',
        mismatchError: 'Les deux nouveaux mots de passe ne correspondent pas.',
        envManagedNotice: "Le mot de passe est actuellement défini via la variable d'environnement ADMIN_PASSWORD. Modifiez-la dans les paramètres du projet.",
        sessionSectionTitle: 'Session & Stockage',
        storageNotice: 'Tous les paramètres, couleurs, catégories, plats et images sont stockés sur le serveur et synchronisés en direct sur tous les appareils.',
        signOutBtn: 'Se déconnecter',
      },
    },
  },
  ar: {
    nav: {
      about: 'من نحن',
      featured: 'المختارات',
      gallery: 'المعرض',
      visit: 'زيارتنا',
      fullMenu: 'القائمة الكاملة',
      backHome: 'الرئيسية',
      home: 'الرئيسية',
      openMenu: 'فتح القائمة',
      closeMenu: 'إغلاق القائمة',
    },
    hero: {
      locationLabel: 'الموقع',
      phoneLabel: 'الهاتف',
      serviceSummary: 'تناول بالمكان · سفري · توصيل',
      priceRangeLabel: 'نطاق الأسعار',
      cashOnly: 'الدفع نقداً فقط',
      kitchenServiceLabel: 'المطبخ والخدمة',
      kitchenServiceValue: 'أطباق الأرز والأجنحة المميزة',
      kitchenServiceSub: 'خيارات نباتية متوفرة',
      reservedHeroLabel: 'صورة الصفحة الرئيسية',
      reservedHeroHint: 'مساحة صورة مخصصة. يمكن لصاحب المطعم رفع أو تغيير الصورة من لوحة التحكم.',
    },
    about: {
      reservedSlotHint: 'مساحة مخصصة · يمكن الرفع من لوحة التحكم',
      practicalEyebrow: 'تفاصيل عملية',
      practicalHeading: 'الخدمات، الخيارات والمرافق',
      practicalSub: 'كل ما يتوفر في فرع دالي إبراهيم',
    },
    featured: {
      emptyTitle: 'لم يتم تحديد أطباق مختارة بعد',
      emptySub: 'يمكن اختيار الأطباق المختارة من لوحة التحكم أو تصفح القائمة الكاملة.',
    },
    gallery: {
      photographSingular: 'صورة',
      photographPlural: 'صور',
      clickToExpand: 'اضغط على أي صورة للتكبير',
      reservedGallerySlot: 'مساحة معرض مخصصة',
      moreFromPrefix: 'المزيد من',
      photoSingular: 'صورة',
      photoPlural: 'صور',
      viewPhoto: 'عرض الصورة',
      showMorePhotos: 'عرض المزيد من الصور',
      hideMorePhotos: 'إخفاء الصور الإضافية',
    },
    fullMenu: {
      searchPlaceholder: 'ابحث عن طبق...',
      searchAria: 'البحث في القائمة',
      clearSearch: 'مسح البحث',
      allCategories: 'كل الفئات',
      subcategoryLabel: 'الفئة الفرعية:',
      allSubcategories: 'الكل',
      noMatchesTitle: 'لا توجد أطباق مطابقة',
      noMatchesSub: 'جرّب مسح البحث أو اختيار فئة أخرى.',
    },
    footer: {
      openingHours: 'ساعات العمل',
      navigation: 'روابط الموقع',
      closed: 'مغلق',
      instagram: 'إنستغرام',
      admin: 'الإدارة',
    },
    days: {
      Monday: 'الاثنين',
      Tuesday: 'الثلاثاء',
      Wednesday: 'الأربعاء',
      Thursday: 'الخميس',
      Friday: 'الجمعة',
      Saturday: 'السبت',
      Sunday: 'الأحد',
    },
    hours: {
      unavailable: 'الأوقات غير متوفرة',
      openNow: 'مفتوح الآن',
      closesAt: 'يغلق في',
      algiersTime: 'بتوقيت الجزائر',
      closedRightNow: 'مغلق حالياً',
      opensTodayAt: 'يفتح اليوم في',
      closedForNight: 'مغلق لبقية اليوم',
      closedOnDay: 'مغلق يوم',
      opensTomorrowAt: 'يفتح غداً في',
      opensDayAt: 'يفتح يوم',
      currentlyClosed: 'مغلق حالياً',
      checkSchedule: 'راجع جدول ساعات العمل أدناه',
    },
    lightbox: {
      close: 'إغلاق العارض',
      prev: 'الصورة السابقة',
      next: 'الصورة التالية',
    },
    app: {
      loading: 'جاري تحميل الموقع والقائمة...',
      unableToLoad: "تعذر تحميل موقع Ruspee's Ain Allah",
      retry: 'إعادة المحاولة',
      previewBanner: 'المعاينة المباشرة نشطة — تغييرات الألوان غير محفوظة بعد.',
      returnToAdmin: 'العودة للوحة التحكم',
      discardPreview: 'إلغاء المعاينة',
    },
    adminLogin: {
      returnTo: 'العودة إلى',
      adminSuffix: 'الإدارة',
      loginSubtitle: 'أدخل كلمة مرور الإدارة لإدارة المحتوى والقائمة والصور والتصميم.',
      setupSubtitle: 'أنشئ كلمة مرور الإدارة لفتح لوحة التحكم وإدارة الموقع.',
      passwordLabel: 'كلمة المرور',
      createPasswordLabel: 'كلمة مرور الإدارة الجديدة',
      passwordPlaceholder: 'أدخل كلمة المرور',
      createPasswordPlaceholder: 'اختر كلمة مرور (8 أحرف على الأقل)',
      passwordRequired: 'يرجى إدخال كلمة المرور.',
      passwordMinLength: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.',
      showPassword: 'إظهار كلمة المرور',
      hidePassword: 'إخفاء كلمة المرور',
      signInBtn: 'دخول لوحة التحكم',
      createAndEnter: 'حفظ كلمة المرور والدخول',
      signingIn: 'جاري التحقق...',
      authorizedNote: 'محمي بتشفير scrypt على الخادم · يتم حفظ الإعدادات والقائمة والألوان في قاعدة البيانات.',
      checkingSession: 'جاري التحقق من الوصول...',
      loginFailed: 'كلمة المرور غير صحيحة. حاول مرة أخرى.',
    },
    admin: {
      ownerDashboard: 'لوحة تحكم المالك',
      viewWebsite: 'معاينة الموقع',
      signOut: 'تسجيل الخروج',
      tabs: {
        general: 'الإعدادات والمحتوى',
        decorative: 'الصور التزيينية',
        menu: 'إدارة القائمة',
        gallery: 'صور المعرض',
        design: 'التصميم والألوان',
        password: 'الأمان والصلاحيات',
      },
      general: {
        title: 'الإعدادات العامة والمحتوى',
        subtitle: 'تعديل معلومات المطعم، ساعات العمل، النصوص بجميع اللغات، الخدمات وترتيب الأقسام.',
        saveAll: 'حفظ كل التغييرات',
        saving: 'جاري الحفظ...',
        savedMsg: 'تم حفظ الإعدادات والمحتوى والتخطيط بنجاح.',
        businessInfoTitle: 'معلومات المطعم والتواصل',
        businessName: 'اسم المطعم',
        logoLabel: 'الشعار الرسمي للمطعم',
        logoHint: 'يُعرض كما هو دون تعديل كهوية رئيسية في الترويسة والتذييل ولوحة الإدارة.',
        uploadLogo: 'رفع الشعار الرسمي',
        replaceLogo: 'تغيير الشعار',
        removeLogo: 'إزالة الشعار',
        restoreOfficialLogo: 'استخدام الشعار الرسمي',
        uploadingLogo: 'جاري رفع الشعار...',
        phone: 'رقم الهاتف',
        address: 'العنوان',
        locationLine: 'المدينة والرمز البريدي',
        instagramUrl: 'رابط إنستغرام',
        priceRange: 'نطاق الأسعار',
        openingHoursTitle: 'ساعات العمل',
        open: 'مفتوح',
        closed: 'مغلق',
        from: 'من',
        to: 'إلى',
        contentCopyTitle: 'العناوين والأوصاف والأزرار',
        editingLangNotice: 'تحرير نصوص الموقع للغة:',
        langEnglish: 'English',
        langFrench: 'Français',
        langArabic: 'العربية',
        heroEyebrow: 'النص العلوي للرئيسية',
        heroTitle: 'العنوان الرئيسي',
        heroIntro: 'النص التقديمي',
        heroPrimaryBtn: 'نص الزر الرئيسي',
        heroSecondaryBtn: 'نص الزر الثانوي',
        aboutSubheading: 'وسم قسم من نحن',
        aboutHeading: 'عنوان قسم من نحن',
        aboutText: 'نص قسم من نحن',
        featuredSubheading: 'وسم الأطباق المختارة',
        featuredHeading: 'عنوان الأطباق المختارة',
        featuredBtn: 'نص زر القائمة الكاملة',
        gallerySubheading: 'وسم المعرض',
        galleryHeading: 'عنوان المعرض',
        fullMenuHeading: 'عنوان صفحة القائمة الكاملة',
        fullMenuSubheading: 'الوصف الفرعي للقائمة الكاملة',
        footerTagline: 'وصف التذييل',
        sectionOrderTitle: 'ترتيب وظهور أقسام الصفحة الرئيسية',
        visible: 'ظاهر',
        hidden: 'مخفي',
        featuresTitle: 'الخدمات والخيارات والمرافق',
        addGroup: 'إضافة مجموعة',
        itemsPerLine: 'العناصر (سطر لكل عنصر)',
        reviewsTitle: 'أبرز انطباعات الضيوف',
        reviewsSub: 'ملخص النقاط التي يقدرها الزبائن.',
        addHighlight: 'إضافة نقطة',
        sectionLabels: {
          about: "عن Ruspee's Ain Allah",
          features: 'الخدمات والخيارات والمرافق',
          featured: 'الأطباق المختارة',
          reviews: 'انطباعات الزوار',
          gallery: 'معرض الصور',
        },
      },
      decorative: {
        title: 'الصور التزيينية للموقع',
        subtitle: 'مواضع مستقلة (1 للرئيسية، 2 لمن نحن، 4 للمعرض، مع إمكانية إضافة مواضع إضافية). منفصلة تماماً عن صور القائمة.',
        clearAllPrompt: 'مسح جميع صور المعرض التزيينية؟',
        confirmClear: 'تأكيد المسح',
        cancel: 'إلغاء',
        clearAllBtn: 'حذف كل صور المعرض التزيينية',
        addSlotLabel: 'تسمية الموضع الإضافي (الثامن فأكثر)',
        addSlotPlaceholder: 'مثال: إطار المعرض 5 أو صورة الجلسة الخارجية',
        sectionLabel: 'القسم',
        addSlotBtn: 'إضافة موضع',
        secHero: 'القسم الرئيسي (الموضع 1)',
        secAbout: 'قسم من نحن (موضعان)',
        secGallery: 'إطارات المعرض التزيينية (4+ مواضع)',
        secExtra: 'مواضع تزيينية إضافية',
        coreSlot: 'موضع أساسي',
        customSlot: 'موضع مضاف',
        previewUnsaved: 'معاينة (غير منشور)',
        emptySlot: 'موضع فارغ',
        optionalCaption: 'وصف اختياري',
        captionPlaceholder: 'وصف الصورة (اختياري)',
        chooseReplacement: 'اختيار بديل',
        chooseImage: 'اختيار صورة',
        cancelPreview: 'إلغاء المعاينة',
        publish: 'نشر',
        publishing: 'جاري النشر...',
        deleteImage: 'حذف الصورة',
        removeSlot: 'إزالة الموضع',
      },
      menu: {
        title: 'إدارة القائمة',
        subtitle: 'إدارة الفئات، المنتجات، الأسعار، الأطباق المختارة للرئيسية، وصور المنتجات المستقلة.',
        previewFullMenu: 'معاينة القائمة الكاملة',
        addProduct: 'إضافة منتج',
        categoriesTitle: 'الفئات',
        newCatPlaceholder: 'اسم الفئة الجديدة',
        newCatDescPlaceholder: 'وصف اختياري',
        addCategory: 'إضافة فئة',
        save: 'حفظ',
        cancel: 'إلغاء',
        delete: 'حذف',
        no: 'لا',
        editProductTitle: 'تعديل المنتج',
        newProductTitle: 'منتج جديد',
        productName: 'اسم المنتج',
        category: 'الفئة',
        subcategoryOptional: 'الفئة الفرعية (اختياري)',
        subcategoryPlaceholder: 'مثال: RICE ZONE, NOUILLES, WINGS',
        descriptionOptional: 'الوصف (اختياري)',
        descriptionPlaceholder: 'النص أو الخيارات الظاهرة في القائمة',
        optionsNoteOptional: 'ملاحظة الخيارات (اختياري)',
        optionsNotePlaceholder: 'مثال: 1ER POT OFFERT · LE 2ÈME À 80 DA',
        pricesLabel: 'الأسعار والأحجام (دج)',
        addPriceOption: 'إضافة خيار سعر',
        sizePlaceholder: 'الحجم أو الخيار (مثال: L, XL, 6 PCS)',
        pricePlaceholder: 'السعر دج',
        notePlaceholder: 'ملاحظة (مثال: OFFERT)',
        productImageTitle: 'صورة المنتج (اختيارية)',
        productImageHint: 'اتركه فارغاً لعرض النص فقط دون أي إطار صورة فارغ.',
        replaceImage: 'استبدال الصورة',
        uploadImage: 'رفع صورة',
        removeImage: 'إزالة الصورة',
        featuredToggle: 'عرض في قسم الأطباق المختارة بالرئيسية',
        saveProduct: 'حفظ التعديلات',
        createProduct: 'إنشاء المنتج',
        saving: 'جاري الحفظ...',
        productsCount: 'المنتجات',
        all: 'الكل',
        featuredBadge: 'مختار',
        featureBtn: 'تمييز',
        editBtn: 'تعديل',
        deleteBtn: 'حذف',
      },
      gallery: {
        title: 'صور المعرض الإضافية',
        subtitle: 'رفع وترتيب صور المعرض بشكل مستقل تماماً عن المواضع التزيينية وصور القائمة.',
        deleteAllPrompt: 'حذف جميع صور المعرض؟',
        confirmDeleteAll: 'تأكيد الحذف للجميع',
        cancel: 'إلغاء',
        deleteAllBtn: 'حذف كل صور المعرض',
        uploadTitle: 'رفع صورة جديدة',
        selectPhoto: 'اختيار صورة',
        optionalCaption: 'وصف اختياري',
        addToGallery: 'إضافة للمعرض',
        uploading: 'جاري الرفع...',
        emptyTitle: 'لا توجد صور إضافية في المعرض بعد',
        emptySub: 'ارفع صوراً أعلاه لتوسيع المعرض.',
        replace: 'استبدال',
      },
      design: {
        title: 'تخصيص التصميم والألوان',
        subtitle: 'خصّص ألوان كل قسم من الموقع بشكل مستقل مع معاينة فورية قبل الحفظ.',
        previewOnSite: 'معاينة على الموقع',
        saveColorScheme: 'حفظ الألوان',
        saving: 'جاري الحفظ...',
        resetSection: 'استعادة الافتراضي للقسم',
        livePreviewTitle: 'المعاينة المباشرة للموقع',
        liveSiteNotice: 'القسم الفعلي من الموقع — يتحدث فوراً مع كل تعديل',
        currentColor: 'الحالي',
        unsavedBadge: 'غير محفوظ',
        savedBadge: 'محفوظ',
        galleryEmptyPreview: 'لا توجد صور مرفوعة بعد — معاينة ألوان البطاقات والتمييز.',
        previewSampleHeading: 'معاينة',
        previewSampleBody: 'معاينة الخلفية والنصوص ولون التمييز والبطاقات وتباين الأزرار.',
        primaryBtnSample: 'الزر الرئيسي',
        secondaryBtnSample: 'إطار ثانوي',
        sections: {
          hero: { label: 'الرئيسية والترويسة', desc: 'الشريط العلوي، قسم الترحيب وساعات العمل' },
          about: { label: 'من نحن والخدمات والانطباعات', desc: 'قسم من نحن، المرافق وآراء الزوار' },
          featured: { label: 'الأطباق المختارة', desc: 'قسم الأطباق المختارة في الصفحة الرئيسية' },
          gallery: { label: 'المعرض', desc: 'الإطارات التزيينية وصور المعرض الإضافية' },
          fullMenu: { label: 'صفحة القائمة الكاملة', desc: 'القائمة الكاملة مع فلاتر الفئات' },
          footer: { label: 'التذييل والتواصل', desc: 'معلومات التواصل وساعات العمل والروابط' },
        },
        fields: {
          bg: 'لون الخلفية',
          text: 'لون النص',
          accent: 'لون التمييز',
          buttonBg: 'لون الزر',
          buttonText: 'لون نص الزر',
          cardBg: 'خلفية البطاقة',
          border: 'لون الحدود',
        },
      },
      password: {
        title: 'الأمان وكلمة المرور',
        subtitle: 'تغيير كلمة مرور لوحة التحكم وإدارة الجلسة.',
        changeSectionTitle: 'تغيير كلمة مرور الإدارة',
        changeSectionDesc: 'حدّث كلمة المرور الوحيدة المطلوبة للدخول إلى لوحة التحكم.',
        currentPasswordLabel: 'كلمة المرور الحالية',
        newPasswordLabel: 'كلمة المرور الجديدة',
        confirmPasswordLabel: 'تأكيد كلمة المرور الجديدة',
        showBtn: 'إظهار',
        hideBtn: 'إخفاء',
        updatePasswordBtn: 'تحديث كلمة المرور',
        updatingBtn: 'جاري التحديث...',
        changedSuccess: 'تم تحديث كلمة مرور الإدارة بنجاح.',
        changeFailed: 'تعذر تحديث كلمة المرور.',
        minLengthError: 'يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل.',
        mismatchError: 'كلمة المرور الجديدة وتأكيدها غير متطابقين.',
        envManagedNotice: 'كلمة مرور الإدارة مُدارة حالياً عبر متغير البيئة ADMIN_PASSWORD في إعدادات المشروع.',
        sessionSectionTitle: 'الجلسة وحفظ البيانات',
        storageNotice: 'تُحفظ جميع إعدادات الموقع والألوان والفئات والمنتجات والصور على الخادم وتُزامَن مباشرة مع جميع الأجهزة.',
        signOutBtn: 'تسجيل الخروج من الإدارة',
      },
    },
  },
};

// Localization lookup for seeded feature group titles, feature items, and review highlights
const FEATURE_TITLE_MAP: Record<string, { fr: string; ar: string }> = {
  'Service & Dining': { fr: 'Service & Restauration', ar: 'الخدمة وتناول الطعام' },
  Offerings: { fr: 'Offres', ar: 'الخيارات المتاحة' },
  'Space & Amenities': { fr: 'Espace & Commodités', ar: 'المكان والمرافق' },
  'Parking, Pets & Payment': { fr: 'Stationnement, Animaux & Paiement', ar: 'المواقف والحيوانات والدفع' },
};

const FEATURE_ITEM_MAP: Record<string, { fr: string; ar: string }> = {
  'Dine-in': { fr: 'Sur place', ar: 'تناول الطعام في المكان' },
  Takeaway: { fr: 'À emporter', ar: 'طلبات خارجية (سفري)' },
  Delivery: { fr: 'Livraison', ar: 'توصيل' },
  'On-site services': { fr: 'Services sur place', ar: 'خدمات في الموقع' },
  'Counter service': { fr: 'Service au comptoir', ar: 'خدمة عند الكاونتر' },
  'Table service': { fr: 'Service à table', ar: 'خدمة على الطاولة' },
  Seating: { fr: 'Places assises', ar: 'أماكن جلوس' },
  'Popular for solo dining': { fr: 'Apprécié pour manger seul', ar: 'مناسب لتناول الطعام بمفردك' },
  'Small plates': { fr: 'Petites assiettes', ar: 'أطباق صغيرة' },
  'Vegetarian options': { fr: 'Options végétariennes', ar: 'خيارات نباتية' },
  'Vegan options': { fr: 'Options véganes', ar: 'خيارات نباتية صرفة (فيغان)' },
  'Happy-hour food': { fr: 'Plats Happy Hour', ar: 'وجبات ساعات العروض' },
  'Happy-hour drinks': { fr: 'Boissons Happy Hour', ar: 'مشروبات ساعات العروض' },
  'Late-night food': { fr: 'Restauration tardive', ar: 'وجبات ليلية متأخرة' },
  'Cosy atmosphere': { fr: 'Ambiance cosy', ar: 'أجواء مريحة ودافئة' },
  'Family friendly': { fr: 'Adapté aux familles', ar: 'مناسب للعائلات' },
  'Free Wi-Fi': { fr: 'Wi-Fi gratuit', ar: 'واي فاي مجاني' },
  Toilet: { fr: 'Toilettes', ar: 'دورة مياه' },
  'Good for kids': { fr: 'Adapté aux enfants', ar: 'مناسب للأطفال' },
  'High chairs': { fr: 'Chaises hautes', ar: 'كراسي مرتفعة للأطفال' },
  "Kids' menu": { fr: 'Menu enfant', ar: 'قائمة للأطفال' },
  'Cash only': { fr: 'Espèces uniquement', ar: 'الدفع نقداً فقط' },
  'Free parking lot': { fr: 'Parking gratuit', ar: 'موقف سيارات مجاني' },
  'Free street parking': { fr: 'Stationnement gratuit dans la rue', ar: 'ركن مجاني في الشارع' },
  'Dogs allowed outside': { fr: 'Chiens acceptés en extérieur', ar: 'يُسمح بالكلاب في الخارج' },
};

const REVIEW_MAP: Record<string, { title: { fr: string; ar: string }; summary: { fr: string; ar: string } }> = {
  rev_1: {
    title: { fr: 'Décor & Ambiance', ar: 'الديكور والأجواء' },
    summary: {
      fr: 'Une belle décoration et une atmosphère cosy adaptée aussi bien aux repas en solo qu’aux sorties en famille.',
      ar: 'ديكور جميل وأجواء مريحة ومرحبة تناسب الزوار الأفراد والعائلات.',
    },
  },
  rev_2: {
    title: { fr: 'Plats Signatures', ar: 'الأطباق المميزة' },
    summary: {
      fr: 'Un Butter Chicken authentique, des ailes épicées plus saines non frites et une belle variété de repas rapides et savoureux.',
      ar: 'طبق باتر تشيكن أصيل، وأجنحة متبلة صحية غير مقلية، وتنوع مدروس من الوجبات السريعة واللذيذة.',
    },
  },
  rev_3: {
    title: { fr: 'Service & Rapport qualité-prix', ar: 'الخدمة والقيمة' },
    summary: {
      fr: 'Une équipe accueillante et professionnelle offrant un service attentif à des prix accessibles.',
      ar: 'طاقم عمل ودود ومحترف يقدم خدمة عملاء ممتازة بأسعار مناسبة.',
    },
  },
};

export function translateFeatureTitle(title: string, lang: Language): string {
  if (lang === 'en') return title;
  return FEATURE_TITLE_MAP[title]?.[lang] ?? title;
}

export function translateFeatureItem(item: string, lang: Language): string {
  if (lang === 'en') return item;
  return FEATURE_ITEM_MAP[item]?.[lang] ?? item;
}

export function translateReviewHighlight(
  item: { id: string; title: string; summary: string },
  lang: Language
): { title: string; summary: string } {
  if (lang === 'en') return { title: item.title, summary: item.summary };
  const mapped = REVIEW_MAP[item.id];
  if (!mapped) return { title: item.title, summary: item.summary };
  return {
    title: mapped.title[lang],
    summary: mapped.summary[lang],
  };
}

export function getLocalizedField(
  settings: SiteSettings,
  field: keyof LocalizedSiteContent,
  lang: Language
): string {
  if (lang === 'en') {
    return settings[field];
  }
  const override = settings.localizedContent?.[lang]?.[field];
  if (typeof override === 'string' && override.trim().length > 0) {
    return override;
  }
  return settings[field];
}
