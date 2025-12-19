package com.aivisualshopper.backend.controller;

import com.google.api.gax.core.FixedCredentialsProvider;
import com.google.auth.oauth2.GoogleCredentials;
import com.google.cloud.vision.v1.*;
import com.google.protobuf.ByteString;
import org.springframework.core.io.ClassPathResource;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;

@RestController
@RequestMapping("/api/vision")
@CrossOrigin(origins = "http://localhost:5173")
public class VisionController {

    @PostMapping("/analyze")
    public Map<String, Object> analyzeImage(@RequestParam("image") MultipartFile file) {
        try {
            GoogleCredentials creds = GoogleCredentials
                    .fromStream(new ClassPathResource("vision-key.json").getInputStream())
                    .createScoped(List.of("https://www.googleapis.com/auth/cloud-platform"));

            ImageAnnotatorSettings settings =
                    ImageAnnotatorSettings.newBuilder()
                            .setCredentialsProvider(FixedCredentialsProvider.create(creds))
                            .build();

            ByteString imgBytes = ByteString.readFrom(file.getInputStream());
            Image img = Image.newBuilder().setContent(imgBytes).build();

            Feature feature = Feature.newBuilder()
                    .setType(Feature.Type.LABEL_DETECTION)
                    .build();

            AnnotateImageRequest request =
                    AnnotateImageRequest.newBuilder()
                            .addFeatures(feature)
                            .setImage(img)
                            .build();

            try (ImageAnnotatorClient vision = ImageAnnotatorClient.create(settings)) {
                BatchAnnotateImagesResponse response =
                        vision.batchAnnotateImages(List.of(request));

                List<Map<String, Object>> labels = new ArrayList<>();

                for (EntityAnnotation ann :
                        response.getResponses(0).getLabelAnnotationsList()) {

                    if (ann.getScore() < 0.6) continue; // filter weak hits

                    Map<String, Object> label = new HashMap<>();
                    label.put("label", ann.getDescription());
                    label.put("score", ann.getScore());
                    labels.add(label);
                }

                return Map.of("labels", labels);
            }

        } catch (Exception e) {
            e.printStackTrace();
            return Map.of(
                    "error",
                    e.getClass().getSimpleName() + ": " + e.getMessage()
            );
        }
    }
}
