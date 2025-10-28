package com.ssafy.meethub.user.repository;

import com.ssafy.meethub.user.entity.Folder;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FolderRepository extends JpaRepository<Folder, Long> {
    Optional<Folder> findByIdAndIsDeletedFalse(Long id);
}
