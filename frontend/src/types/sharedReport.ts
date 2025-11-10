// 공유받은 파일 응답 타입
export interface SharedReport {
  id: number;
  folderId: number;
  name: string;
  permission: string;
  createdAt: string;
}

// 공유받은 폴더 응답 타입
export interface SharedFolder {
  id: number;
  parentId: number;
  name: string;
  permission: string;
  createdAt: string;
}
