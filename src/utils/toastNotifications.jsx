// src/utils/toastNotifications.js
import { toast } from "react-toastify";

// Birthday notification with confetti effect
export const showBirthdayToast = (name) => {
  triggerConfetti();

  toast.success(
    <div
      className="flex items-center space-x-3"
      style={{ pointerEvents: "none" }}
    >
      <div className="text-4xl animate-bounce">🎂</div>
      <div>
        <div className="font-bold text-lg">Happy Birthday!</div>
        <div className="text-sm">Today is {name}'s special day! 🎉</div>
      </div>
    </div>,
    {
      autoClose: 7000,
      className: "birthday-toast",
      progressClassName: "birthday-progress",
      closeButton: true,
      closeOnClick: true,
      draggable: true,
      pauseOnHover: true,
      hideProgressBar: false,
    }
  );
};

// Anniversary notification with confetti
export const showAnniversaryToast = (name, years) => {
  triggerConfetti();

  toast.success(
    <div
      className="flex items-center space-x-3"
      style={{ pointerEvents: "none" }}
    >
      <div className="text-4xl animate-bounce">🎉</div>
      <div>
        <div className="font-bold text-lg">Work Anniversary!</div>
        <div className="text-sm">
          {name} celebrates {years} year{years > 1 ? "s" : ""} with us! 🏆
        </div>
      </div>
    </div>,
    {
      autoClose: 7000,
      className: "anniversary-toast",
      closeButton: true,
      closeOnClick: true,
      draggable: true,
      pauseOnHover: true,
      hideProgressBar: false,
    }
  );
};

// New joinee notification with confetti
export const showNewJoineeToast = (name) => {
  triggerConfetti();

  toast.info(
    <div
      className="flex items-center space-x-3"
      style={{ pointerEvents: "none" }}
    >
      <div className="text-4xl animate-wave">👋</div>
      <div>
        <div className="font-bold text-lg">Welcome!</div>
        <div className="text-sm">{name} just joined the team! 🎊</div>
      </div>
    </div>,
    {
      autoClose: 7000,
      className: "joinee-toast",
      closeButton: true,
      closeOnClick: true,
      draggable: true,
      pauseOnHover: true,
      hideProgressBar: false,
    }
  );
};

// Wish received notification
export const showWishReceivedToast = (senderName, wishType) => {
  const getWishIcon = (type) => {
    switch (type) {
      case "birthday":
        return "🎂";
      case "anniversary":
        return "🎉";
      case "joinee":
        return "👋";
      default:
        return "💌";
    }
  };

  const getWishMessage = (type) => {
    switch (type) {
      case "birthday":
        return "sent you a birthday wish!";
      case "anniversary":
        return "congratulated you on your work anniversary!";
      case "joinee":
        return "welcomed you to the team!";
      default:
        return "sent you a wish!";
    }
  };

  // Only trigger confetti for celebration wishes
  if (["birthday", "anniversary", "joinee"].includes(wishType)) {
    triggerConfetti();
  }

  toast.success(
    <div
      className="flex items-center space-x-3"
      style={{ pointerEvents: "none" }}
    >
      <div className="text-3xl">{getWishIcon(wishType)}</div>
      <div>
        <div className="font-bold">{senderName}</div>
        <div className="text-sm">{getWishMessage(wishType)}</div>
      </div>
    </div>,
    {
      autoClose: 5000,
      closeButton: true,
      closeOnClick: true,
      draggable: true,
      pauseOnHover: true,
      hideProgressBar: false,
    }
  );
};

// Comment received notification (NO confetti)
export const showCommentReceivedToast = (commenterName) => {
  toast.info(
    <div
      className="flex items-center space-x-3"
      style={{ pointerEvents: "none" }}
    >
      <div className="text-2xl">💬</div>
      <div>
        <div className="font-bold">{commenterName}</div>
        <div className="text-sm">commented on your wish</div>
      </div>
    </div>,
    {
      autoClose: 4000,
      closeButton: true,
      closeOnClick: true,
      draggable: true,
      pauseOnHover: true,
      hideProgressBar: false,
    }
  );
};

// Like received notification (NO confetti)
export const showLikeReceivedToast = (likerName) => {
  toast.info(
    <div
      className="flex items-center space-x-3"
      style={{ pointerEvents: "none" }}
    >
      <div className="text-2xl">❤️</div>
      <div>
        <div className="font-bold">{likerName}</div>
        <div className="text-sm">liked your wish</div>
      </div>
    </div>,
    {
      autoClose: 3000,
      closeButton: true,
      closeOnClick: true,
      draggable: true,
      pauseOnHover: true,
      hideProgressBar: false,
    }
  );
};

// Confetti effect function
const triggerConfetti = () => {
  const colors = [
    "#9333ea",
    "#ec4899",
    "#f59e0b",
    "#10b981",
    "#3b82f6",
    "#ef4444",
  ];
  const confettiCount = 80;
  const container = document.createElement("div");

  container.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    pointer-events: none;
    z-index: 999;
    overflow: hidden;
  `;

  document.body.appendChild(container);

  for (let i = 0; i < confettiCount; i++) {
    setTimeout(() => {
      const confetti = document.createElement("div");
      const size = Math.random() * 8 + 4;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const startX = Math.random() * window.innerWidth;
      const endX = startX + (Math.random() - 0.5) * 200;
      const duration = Math.random() * 2 + 2;
      const delay = Math.random() * 0.3;
      const rotation = Math.random() * 360;
      const rotationSpeed = Math.random() * 360 + 180;

      confetti.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        top: -20px;
        left: ${startX}px;
        border-radius: ${Math.random() > 0.5 ? "50%" : "2px"};
        opacity: 1;
        transform: rotate(${rotation}deg);
        pointer-events: none;
        animation: confettiFall${i} ${duration}s ease-in ${delay}s forwards;
      `;

      const keyframes = `
        @keyframes confettiFall${i} {
          0% {
            transform: translateY(0) translateX(0) rotate(${rotation}deg);
            opacity: 1;
          }
          100% {
            transform: translateY(${window.innerHeight + 50}px) translateX(${
        endX - startX
      }px) rotate(${rotation + rotationSpeed}deg);
            opacity: 0;
          }
        }
      `;

      const style = document.createElement("style");
      style.textContent = keyframes;
      document.head.appendChild(style);
      container.appendChild(confetti);
    }, i * 10);
  }

  setTimeout(() => {
    container.remove();
    const styles = document.querySelectorAll("style");
    styles.forEach((style) => {
      if (style.textContent.includes("confettiFall")) {
        style.remove();
      }
    });
  }, 5000);
};

// Success notification
export const showSuccessToast = (message) => {
  toast.success(message, {
    closeButton: true,
    closeOnClick: true,
    draggable: true,
    pauseOnHover: true,
    hideProgressBar: false,
  });
};

// Error notification
export const showErrorToast = (message) => {
  toast.error(message, {
    closeButton: true,
    closeOnClick: true,
    draggable: true,
    pauseOnHover: true,
    hideProgressBar: false,
  });
};

// Info notification
export const showInfoToast = (message) => {
  toast.info(message, {
    closeButton: true,
    closeOnClick: true,
    draggable: true,
    pauseOnHover: true,
    hideProgressBar: false,
  });
};

// ✅ NEW: Warning notification function
export const showWarningToast = (message) => {
  toast.warn(message, {
    closeButton: true,
    closeOnClick: true,
    draggable: true,
    pauseOnHover: true,
    hideProgressBar: false,
  });
};
