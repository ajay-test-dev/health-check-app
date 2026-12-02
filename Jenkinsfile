pipeline {
  agent { label 'docker' }

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    parameters {
        booleanParam(name: 'PUSH_IMAGE', defaultValue: false,
                     description: 'Docker Hub pe image push karni hai?')
        string(name: 'DOCKERHUB_USER', defaultValue: '',
               description: 'Docker Hub username (sirf PUSH_IMAGE ke liye)')
    }

    environment {
        IMAGE     = 'healthcheck-app'
        TAG       = "${env.BUILD_NUMBER}"
        CONTAINER = 'healthcheck-app'
        APP_PORT  = '3000'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        // Tests Docker ke andar chalte hain, Jenkins machine pe Node chahiye hi nahi
        stage('Test') {
            steps {
                sh 'docker build --target test -t ${IMAGE}-test:${TAG} .'
            }
        }

        stage('Build Image') {
            steps {
                sh '''
                  docker build \
                    --build-arg APP_VERSION=${TAG} \
                    -t ${IMAGE}:${TAG} \
                    -t ${IMAGE}:latest .
                '''
            }
        }

        // Naya image ek temporary container mein chala ke /api/health check karo
        stage('Smoke Test') {
            steps {
                sh '''
                  docker rm -f smoke-${BUILD_NUMBER} || true
                  docker run -d --name smoke-${BUILD_NUMBER} ${IMAGE}:${TAG}

                  for i in $(seq 1 15); do
                    if docker exec smoke-${BUILD_NUMBER} wget -qO- http://127.0.0.1:3000/api/health | grep -q '"status":"ok"'; then
                      echo "Smoke test pass"
                      exit 0
                    fi
                    echo "Wait kar rahe hain... ($i/15)"
                    sleep 2
                  done

                  echo "Smoke test fail, container logs:"
                  docker logs smoke-${BUILD_NUMBER}
                  exit 1
                '''
            }
            post {
                always {
                    sh 'docker rm -f smoke-${BUILD_NUMBER} || true'
                }
            }
        }

        // Optional: Docker Hub pe push (pehle Jenkins mein 'dockerhub-creds' credential banao)
        stage('Push to Docker Hub') {
            when {
                expression { params.PUSH_IMAGE && params.DOCKERHUB_USER?.trim() }
            }
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DH_USER', passwordVariable: 'DH_PASS')]) {
                    sh '''
                      echo "$DH_PASS" | docker login -u "$DH_USER" --password-stdin
                      docker tag ${IMAGE}:${TAG} ${DOCKERHUB_USER}/${IMAGE}:${TAG}
                      docker tag ${IMAGE}:${TAG} ${DOCKERHUB_USER}/${IMAGE}:latest
                      docker push ${DOCKERHUB_USER}/${IMAGE}:${TAG}
                      docker push ${DOCKERHUB_USER}/${IMAGE}:latest
                    '''
                }
            }
        }

        // Plain Pipeline job mein BRANCH_NAME null hota hai, isliye dono cases handle kiye
        stage('Deploy') {
            when {
                expression { env.BRANCH_NAME == null || env.BRANCH_NAME == 'main' }
            }
            steps {
                sh '''
                  docker rm -f ${CONTAINER} || true
                  docker run -d \
                    --name ${CONTAINER} \
                    --restart unless-stopped \
                    -p ${APP_PORT}:3000 \
                    ${IMAGE}:${TAG}
                '''
            }
        }
    }

    post {
        success {
            echo "Deploy ho gaya. App: http://localhost:${APP_PORT}  (build #${TAG})"
        }
        failure {
            echo 'Build fail hua. Console Output dekho.'
        }
        always {
            // Purane unused images hatao, disk bharne se bachne ke liye
            sh 'docker image prune -f || true'
        }
    }
}
