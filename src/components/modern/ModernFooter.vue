<template>
  <footer class="modern-footer">
    <div class="footer-content">
      <div class="footer-section">
        <p class="copyright">
          <span>&copy; {{ currentYear }} Maijin Data Platform</span>
        </p>
      </div>

      <div class="footer-section">
        <ul class="footer-links">
          <li>
            <a href="javascript:" @click="handleLink('about')">关于我们</a>
          </li>
          <li>
            <a href="javascript:" @click="handleLink('help')">帮助中心</a>
          </li>
          <li>
            <a href="javascript:" @click="handleLink('feedback')">反馈意见</a>
          </li>
          <li>
            <a href="javascript:" @click="handleLink('privacy')">隐私政策</a>
          </li>
        </ul>
      </div>

      <div class="footer-section">
        <p class="version">v{{ appVersion }}</p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import {ref} from "vue";
import {ElMessage} from "element-plus";

const currentYear = ref(new Date().getFullYear());
const appVersion = ref(import.meta.env.VITE_APP_VERSION || "1.0.0");

const handleLink = (type: string) => {
  const links: Record<string, string> = {
    about: "https://example.com/about",
    help: "https://example.com/help",
    feedback: "https://example.com/feedback",
    privacy: "https://example.com/privacy",
  };

  if (links[type]) {
    window.open(links[type], "_blank");
    ElMessage.info("已打开新页面");
  }
};
</script>

<style scoped lang="scss">
.modern-footer {
  height: 50px;
  background: white;
  border-top: 1px solid #e8eaed;
  display: flex;
  align-items: center;
  padding: 0 24px;
  font-size: 12px;
  color: #909399;

  .footer-content {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;

    .footer-section {
      display: flex;
      align-items: center;
      gap: 16px;

      p {
        margin: 0;
        white-space: nowrap;
      }

      .copyright {
        font-size: 12px;
        color: #909399;

        span {
          display: inline-block;
        }
      }

      .footer-links {
        display: flex;
        list-style: none;
        margin: 0;
        padding: 0;
        gap: 16px;

        li {
          display: inline;

          a {
            color: #909399;
            text-decoration: none;
            transition: color 0.2s;

            &:hover {
              color: #409eff;
              text-decoration: underline;
            }
          }
        }
      }

      .version {
        font-size: 12px;
        color: #bfccd9;
      }
    }
  }
}

@media (max-width: 768px) {
  .modern-footer {
    padding: 0 12px;

    .footer-content {
      flex-direction: column;
      gap: 8px;

      .footer-section {
        gap: 8px;

        .footer-links {
          gap: 8px;

          li {
            a {
              font-size: 11px;
            }
          }
        }
      }
    }
  }
}
</style>