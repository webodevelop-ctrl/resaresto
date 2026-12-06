#!/usr/bin/env bash
# Met à jour la pile avec le service : deploy-service.sh <tag-image> <adresse>
#
# ECS Express Mode annule un déploiement quand son alarme de taux d'erreurs se
# déclenche. Avec très peu de trafic, une seule requête en erreur (un robot, un
# nouveau démarrage) suffit : on réessaie, la pile est alors revenue à son état
# précédent et la mise à jour reprend.
set -euo pipefail
tag=$1
app_url=$2

for attempt in 1 2 3; do
  # NETWORK (VpcId=… VpcCidr=… SubnetIds=…) vient du workflow, sans guillemets
  # exprès : un paramètre par mot.
  # shellcheck disable=SC2086
  if aws cloudformation deploy --stack-name "${STACK:-resaresto}" \
    --template-file infra/stack.yml --capabilities CAPABILITY_NAMED_IAM \
    --no-fail-on-empty-changeset \
    --parameter-overrides $NETWORK DeployService=true ImageTag="$tag" AppUrl="$app_url"; then
    exit 0
  fi
  echo "Essai $attempt/3 échoué (déploiement annulé ?)." >&2
  sleep 60
done
exit 1
