import { Link } from "react-router-dom";

import { Button } from "@/components/ui/Button";

import styles from "./NotFoundPage.module.css";

export function NotFoundPage() {
  return (
    <div className={styles.root}>
      <div className={styles.inner}>
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>찾을 수 없는 페이지예요</h1>
        <p className={styles.lede}>
          주소를 다시 확인해주세요. 약쏙 메인으로 안내해드릴게요.
        </p>
        <Link to="/">
          <Button variant="primary">메인으로 가기</Button>
        </Link>
      </div>
    </div>
  );
}
