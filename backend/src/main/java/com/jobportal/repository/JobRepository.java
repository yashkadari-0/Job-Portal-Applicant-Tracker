package com.jobportal.repository;

import com.jobportal.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {
    @Query("select j from Job j where (:keyword is null or lower(j.title) like lower(concat('%', :keyword, '%')) or lower(j.company) like lower(concat('%', :keyword, '%')) or lower(j.skills) like lower(concat('%', :keyword, '%'))) and (:location is null or lower(j.location) like lower(concat('%', :location, '%'))) order by j.createdAt desc")
    List<Job> search(@Param("keyword") String keyword, @Param("location") String location);
    List<Job> findByRecruiterIdOrderByCreatedAtDesc(Long recruiterId);
}