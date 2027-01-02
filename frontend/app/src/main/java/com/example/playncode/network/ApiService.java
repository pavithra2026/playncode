package com.example.playncode.network;

import com.example.playncode.model.CodingQuestion;
import com.example.playncode.model.JDoodleResponse;
import com.example.playncode.model.LessonDetailResponse;
import com.example.playncode.model.LoginResponse;
import com.example.playncode.model.QuizQuestion;
import com.example.playncode.model.RegisterResponse;
import com.example.playncode.model.ResetPasswordResponse;

import java.util.List;

import retrofit2.Call;
import retrofit2.http.Field;
import retrofit2.http.FormUrlEncoded;
import retrofit2.http.GET;
import retrofit2.http.POST;
import retrofit2.http.Query;

public interface ApiService {

    @FormUrlEncoded
    @POST("login.php")
    Call<LoginResponse> login(
            @Field("email") String email,
            @Field("password") String password
    );

    @FormUrlEncoded
    @POST("register.php")
    Call<RegisterResponse> register(
            @Field("name") String name,
            @Field("email") String email,
            @Field("password") String password
    );

    @GET("get_lesson.php")
    Call<LessonDetailResponse> getLessonDetail(
            @Query("lesson_id") String lessonId
    );

    @GET("getLessonDetail.php")
    Call<LessonDetailResponse> getLessonDetail(
            @Query("lesson_id") int lessonId,
            @Query("language") String language
    );

    @GET("get_quiz.php")
    Call<List<QuizQuestion>> getQuiz(
            @Query("lesson_id") int lessonId,
            @Query("language") String language
    );

    @GET("get_coding.php")
    Call<List<CodingQuestion>> getCodingQuestions(
            @Query("lesson_id") int lessonId,
            @Query("language") String language
    );
    @FormUrlEncoded
    @POST("forgot-password")
    Call<ResetPasswordResponse> sendResetCode(@Field("email") String email);

    @FormUrlEncoded
    @POST("verify-reset-code")
    Call<ResetPasswordResponse> verifyResetCode(
            @Field("email") String email,
            @Field("code") String code
    );

    @FormUrlEncoded
    @POST("reset-password")
    Call<ResetPasswordResponse> resetPassword(
            @Field("email") String email,
            @Field("reset_token") String resetToken,
            @Field("new_password") String newPassword
    );


    /** The backend runs the code on JDoodle, so the keys are not in the app. */
    @FormUrlEncoded
    @POST("run_code.php")
    Call<JDoodleResponse> runCode(
            @Field("code") String code,
            @Field("language") String language
    );
}
